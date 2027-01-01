from argparse import ArgumentParser
import boto3
from copy import deepcopy
from dataclasses import dataclass, field
from datetime import datetime, timedelta, UTC
import logging
import os
from pathlib import Path
from paypalserversdk.configuration import Environment
from paypalserversdk.http.auth.o_auth_2 import ClientCredentialsAuthCredentials
from paypalserversdk.paypal_serversdk_client import PaypalServersdkClient
import sys
from typing import Self, Any

sys.path.append(str(Path(__file__).parents[1] / "lib" / "deploy"))

from audit_log import get_sorted_records, audit_log
from constants import AuditLogEvent, MonthSelect, AuditPair, AuditPath, AuditObj, CONSTANTS

# Constants:
LOG = logging.getLogger(__name__)
AUDIT_BUCKET = "gre7g-com-prod-audit-log"
KEEP_LATEST_MONTHS = 13
ROYALTY_FRACTION = 0.5
PAYPAL_PAYMENT_T_CODE = "T0000"
PAYMENT_EMAIL = "PAYMENT_EMAIL"
PAYPAL_TIMESTAMP_FORMAT = "%Y-%m-%dT%H:%M:%S-0000"


@dataclass
class Payment:
    timestamp: datetime
    transaction_id: str
    neg_amount: float
    status: str
    pos_prev_balance_owed: float = 0.0
    pos_new_balance_owed: float = 0.0

    def to_dict(self) -> AuditObj:
        return {
            "timestamp": self.timestamp.isoformat(),
            "transaction_id": self.transaction_id,
            "neg_amount": self.neg_amount,
            "status": self.status,
            "pos_prev_balance_owed": self.pos_prev_balance_owed,
            "pos_new_balance_owed": self.pos_new_balance_owed,
        }

    @classmethod
    def from_dict(cls, record: AuditObj) -> Self:
        return cls(
            datetime.fromisoformat(record["timestamp"]),
            record["transaction_id"],
            record["neg_amount"],
            record["status"],
            record["pos_prev_balance_owed"],
            record["pos_new_balance_owed"],
        )


@dataclass
class Sale:
    """Details on a sale"""

    timestamp: datetime
    audit_key: AuditPath
    order_id: str
    product_id: str
    name: str
    pos_quantity: int
    pos_cost_per: float
    pos_ext_cost: float
    neg_paypal_fee_frac: float

    def to_dict(self) -> AuditObj:
        """Convert to a dictionary"""
        return {
            "timestamp": self.timestamp.isoformat(),
            "audit_key": self.audit_key,
            "order_id": self.order_id,
            "product_id": self.product_id,
            "name": self.name,
            "pos_quantity": self.pos_quantity,
            "pos_cost_per": self.pos_cost_per,
            "pos_ext_cost": self.pos_ext_cost,
            "neg_paypal_fee_frac": self.neg_paypal_fee_frac,
        }

    @classmethod
    def from_dict(cls, record: AuditObj) -> Self:
        return cls(
            datetime.fromisoformat(record["timestamp"]),
            record["audit_key"],
            record["order_id"],
            record["product_id"],
            record["name"],
            record["pos_quantity"],
            record["pos_cost_per"],
            record["pos_ext_cost"],
            record["neg_paypal_fee_frac"],
        )

    def is_audiobook(self) -> bool:
        """Return True if this sale is for an audiobook"""
        return self.product_id.endswith("-audiobook")


@dataclass
class Totals:
    """Summary of all totals"""

    pos_sales: float = 0.0
    neg_paypal_fees: float = 0.0
    pos_audiobook_sales: float = 0.0
    neg_audiobook_paypal_fees: float = 0.0
    pos_net_audiobook_sales: float = 0.0
    neg_aws_fees: float = 0.0
    pos_royalty_share: float = 0.0
    neg_payments_sent: float = 0.0

    def to_dict(self) -> AuditObj:
        """Convert to a dictionary"""
        return {
            "pos_sales": self.pos_sales,
            "neg_paypal_fees": self.neg_paypal_fees,
            "pos_audiobook_sales": self.pos_audiobook_sales,
            "neg_audiobook_paypal_fees": self.neg_audiobook_paypal_fees,
            "pos_net_audiobook_sales": self.pos_net_audiobook_sales,
            "neg_aws_fees": self.neg_aws_fees,
            "pos_royalty_share": self.pos_royalty_share,
            "neg_payments_sent": self.neg_payments_sent,
        }


@dataclass
class Financials:
    """Financial info for a month"""

    period_start: datetime
    period_end: datetime
    timestamp: datetime = field(default_factory=lambda: datetime.now(UTC))
    pos_prev_balance_owed: float = 0.0
    pos_new_balance_owed: float = 0.0
    sales: list[Sale] = field(default_factory=list)
    audiobook_sales: list[Sale] = field(default_factory=list)
    payments_sent: list[Payment] = field(default_factory=list)
    unlogged_payments: list[Payment] = field(default_factory=list)
    totals: Totals = field(default_factory=Totals)

    def to_dict(self) -> AuditObj:
        return {
            "period_start": self.period_start.isoformat(),
            "period_end": self.period_end.isoformat(),
            "timestamp": self.timestamp.isoformat(),
            "pos_prev_balance_owed": self.pos_prev_balance_owed,
            "pos_new_balance_owed": self.pos_new_balance_owed,
            "sales": [sale.to_dict() for sale in self.sales],
            "payments_sent": [payment.to_dict() for payment in self.payments_sent],
            "totals": self.totals.to_dict(),
        }

    @classmethod
    def from_dict(cls, record: AuditObj) -> Self:
        sales = [Sale.from_dict(sale) for sale in record["sales"]]
        return cls(
            datetime.fromisoformat(record["period_start"]),
            datetime.fromisoformat(record["period_end"]),
            datetime.fromisoformat(record["timestamp"]),
            record["pos_prev_balance_owed"],
            record["pos_new_balance_owed"],
            sales,
            [sale for sale in sales if sale.is_audiobook()],
            [Payment.from_dict(payment) for payment in record["payments_sent"]],
        )


@dataclass
class RoyaltyCalculator:
    """Calculates royalties for the client and tracks payments"""

    # Positive and negative values are coded from the site owner's perspective:
    # * Positive values (pos_ prefix):
    #   * Purchase amount from a customer
    #   * Balance owed (we have possession of the client's money)
    #   * Royalty share (we have possession of the client's money)
    #   * Purchase quantity
    # * Negative values (neg_ prefix):
    #   * A fee we paid
    #   * Payment to the client
    month_start: datetime
    month_end: datetime
    live_fire: bool = False  # Not a dry run
    financials: Financials = field(init=False)
    last_royalty_entry: Financials | None = None
    audit_bucket: str = AUDIT_BUCKET
    pos_balance_owed: float = 0.0
    report_written: bool = False

    def __post_init__(self):
        self.financials = Financials(self.month_start, self.month_end)

    def find_royalty_report(self, select: MonthSelect) -> AuditPair | None:
        """Search the given month for a royalty report"""
        for record_pair in get_sorted_records(self.audit_bucket, select):
            if record_pair[1]["event"] == AuditLogEvent.ROYALTY_CALCULATED:
                return record_pair
        return None

    def fetch_aws_fees(self) -> None:
        """Fetches the month's AWS fees"""
        LOG.info("Fetching AWS fees for %s", self.month_start.strftime("%Y-%m"))
        costs = boto3.client("ce").get_cost_and_usage(
            TimePeriod={
                "Start": self.month_start.strftime("%Y-%m-%d"),
                "End": self.month_end.strftime("%Y-%m-%d"),
            },
            Granularity="MONTHLY",
            Metrics=["UnblendedCost"],
        )
        self.financials.totals.neg_aws_fees = -float(costs["ResultsByTime"][0]["Total"]["UnblendedCost"]["Amount"])

    def find_payments_sent(self, email: str) -> None:
        """Finds payments sent to the given email during the month"""
        LOG.info("Finding payments to: %s", email)

        # Fetch all transactions for the month
        paypal_client = PaypalServersdkClient(
            client_credentials_auth_credentials=ClientCredentialsAuthCredentials(
                o_auth_client_id=os.environ.get("LIVE_PAYPAL_CLIENT_ID"),
                o_auth_client_secret=os.environ.get("LIVE_PAYPAL_CLIENT_SECRET"),
            ),
            environment=Environment.PRODUCTION,
        )
        result = paypal_client.transaction_search.search_transactions(
            {
                "start_date": self.month_start.strftime(PAYPAL_TIMESTAMP_FORMAT),
                "end_date": self.month_end.strftime(PAYPAL_TIMESTAMP_FORMAT),
                "fields": "all",
            }
        )
        assert result.is_success()

        # Filter out just the payments sent to the given email
        payments_sent = []
        neg_total_payments_sent = 0.0
        for detail in result.body.transaction_details:
            info = detail.transaction_info
            if info.transaction_event_code == PAYPAL_PAYMENT_T_CODE:
                if email == detail.payer_info.email_address:
                    neg_amount = float(info.transaction_amount.value)
                    payments_sent.append(
                        Payment(
                            datetime.fromisoformat(info.transaction_initiation_date),
                            info.transaction_id,
                            neg_amount,
                            info.transaction_status,
                        )
                    )
                    neg_total_payments_sent += neg_amount

        # Save findings
        self.financials.payments_sent = sorted(payments_sent, key=lambda payment: payment.timestamp)
        self.financials.totals.neg_payments_sent = neg_total_payments_sent

    def scan_audit_records(self) -> None:
        """Find the sales and payments in the past month from the audit records"""
        self.financials.sales = []
        self.financials.payments_sent = []
        self.financials.unlogged_payments = list(self.financials.payments_sent)  # shallow copy
        for key, record in get_sorted_records(self.audit_bucket, MonthSelect.LAST_MONTH):
            match record["event"]:
                case AuditLogEvent.ROYALTY_CALCULATED:
                    self.last_royalty_entry = Financials.from_dict(record)

                case AuditLogEvent.ROYALTY_PAID:
                    payment = Payment.from_dict(record)
                    self.financials.payments_sent.append(payment)

                    # This payment was logged, so remove it from the unlogged payments list
                    for index, unlogged_payment in enumerate(self.financials.unlogged_payments):
                        if payment.transaction_id == unlogged_payment.transaction_id:
                            del self.financials.unlogged_payments[index]
                            break

                case AuditLogEvent.CONFIRM_ORDER:
                    # Note that all numeric items inside record["order"] are stored as str
                    purchase_unit = record["order"]["purchase_units"][0]
                    for item in purchase_unit["items"]:
                        pos_quantity = int(item["quantity"])
                        pos_cost_per = float(item["unit_amount"]["value"])
                        breakdown = purchase_unit["payments"]["captures"][0]["seller_receivable_breakdown"]
                        neg_paypal_fee = -float(breakdown["paypal_fee"]["value"])
                        pos_ext_cost = pos_quantity * pos_cost_per
                        pos_total = float(purchase_unit["amount"]["value"])
                        pos_item_sale_frac = pos_ext_cost / pos_total
                        self.financials.sales.append(
                            Sale(
                                datetime.fromisoformat(record["timestamp"]),
                                key,
                                purchase_unit["reference_id"],
                                item["sku"],
                                item["name"],
                                pos_quantity,
                                pos_cost_per,
                                pos_ext_cost,
                                neg_paypal_fee * pos_item_sale_frac,
                            )
                        )

    def check_this_month_entries(self) -> bool:
        """Check this month's audit entries"""
        entries_found = False
        self.report_written = False
        for key, record in get_sorted_records(self.audit_bucket, MonthSelect.CURRENT_MONTH):
            if record["event"] in [AuditLogEvent.ROYALTY_CALCULATED, AuditLogEvent.ROYALTY_PAID]:
                self.pos_balance_owed = record["pos_new_balance_owed"]
                entries_found = True
            if record["event"] == AuditLogEvent.ROYALTY_CALCULATED:
                self.report_written = True
        return entries_found

    def create_payment_entries(self):
        """Create audit log entries for payments sent"""
        this_month_entries_found = self.check_this_month_entries()

        if self.financials.unlogged_payments:
            # Before we make a mess, let's verify that everything looks okay. Any logged payments must come before any
            # unlogged payments. Therefore, all unlogged payments must be the last payments listed.
            num_unlogged = len(self.financials.unlogged_payments)
            assert self.financials.unlogged_payments == self.financials.payments_sent[-num_unlogged:]

            # Did we find a royalty calculation? If so, it must also come before any unlogged payments.
            if self.last_royalty_entry:
                assert self.last_royalty_entry.timestamp < self.financials.unlogged_payments[0].timestamp

            # Financial entries such as ROYALTY_CALCULATED and ROYALTY_PAID track the client's outstanding balance. The
            # first such entry will have a pos_prev_balance_owed of 0.0, and then a pos_new_balance_owed that includes
            # the first royalty earned. The next entry will use the last pos_new_balance_owed as its
            # pos_prev_balance_owed, and its pos_new_balance_owed will decrease by the amount of the royalty payment
            # sent, and so on. So at this point, we need a pos_prev_balance_owed.
            if this_month_entries_found:
                pass  # Already updated the pos_balance_owed
            else:
                entries: list[Any] = [self.last_royalty_entry] if self.last_royalty_entry else []
                entries.extend(self.financials.payments_sent[:-num_unlogged])
                entries.sort(key=lambda entry: entry.timestamp)

                if entries:
                    self.pos_balance_owed = entries[-1].pos_new_balance_owed
                else:
                    LOG.warning("No previous entries found. Starting with a balance of 0.00.")
                    self.pos_balance_owed = 0.0

            # Finally, we need to override the timestamps as audit entries are stamped by when they were created, not by
            # when the event occurred. Furthermore, if we are logging multiple payments, we have to ensure they have
            # unique timestamps so that future sorting will be deterministic.
            now = datetime.now(UTC)
            self.financials.timestamp = now
            for payment in self.financials.unlogged_payments:
                # Update balance
                payment.pos_prev_balance_owed = self.pos_balance_owed
                self.pos_balance_owed += payment.neg_amount
                payment.pos_new_balance_owed = self.pos_balance_owed

                # Update timestamp
                copy = deepcopy(payment)
                copy.timestamp = now
                now += timedelta(microseconds=1)
                self.financials.timestamp = now

                # Log payment
                LOG.info("Logging payment: %r", copy)
                if self.live_fire:
                    audit_log(AuditLogEvent.ROYALTY_PAID, **copy.to_dict()).join()

        else:
            LOG.warning("No unlogged payments found")
            if this_month_entries_found:
                pass  # Already updated the pos_balance_owed
            elif self.last_royalty_entry:
                self.pos_balance_owed = self.last_royalty_entry.pos_new_balance_owed
            else:
                LOG.warning("No previous entries found. Starting with a balance of 0.00.")
                self.pos_balance_owed = 0.0
        self.financials.pos_prev_balance_owed = self.pos_balance_owed
        self.financials.pos_new_balance_owed = self.pos_balance_owed

    def find_audiobook_sales(self):
        """Filter the sales for audiobooks"""
        self.financials.audiobook_sales = [sale for sale in self.financials.sales if sale.is_audiobook()]

    def calculate_totals(self):
        """Scan sales to gather totals"""
        self.financials.totals.pos_sales = 0.0
        self.financials.totals.neg_paypal_fees = 0.0
        for sale in self.financials.sales:
            self.financials.totals.pos_sales += sale.pos_ext_cost
            self.financials.totals.neg_paypal_fees += sale.neg_paypal_fee_frac

        self.financials.totals.pos_audiobook_sales = 0.0
        self.financials.totals.neg_audiobook_paypal_fees = 0.0
        for sale in self.financials.audiobook_sales:
            self.financials.totals.pos_audiobook_sales += sale.pos_ext_cost
            self.financials.totals.neg_audiobook_paypal_fees += sale.neg_paypal_fee_frac

    def calculate_royalties(self):
        """Calculate client's royalties"""
        self.financials.totals.pos_net_audiobook_sales = max(
            0,
            self.financials.totals.pos_audiobook_sales
            + self.financials.totals.neg_aws_fees
            + self.financials.totals.neg_audiobook_paypal_fees,
        )
        self.financials.totals.pos_royalty_share = max(
            0, self.financials.totals.pos_net_audiobook_sales * ROYALTY_FRACTION
        )
        self.pos_balance_owed += self.financials.totals.pos_royalty_share + self.financials.totals.neg_payments_sent

        # For logging purposes only
        neg_total_fees = self.financials.totals.neg_audiobook_paypal_fees + self.financials.totals.neg_aws_fees
        if self.financials.totals.pos_audiobook_sales < -neg_total_fees:
            neg_fee_fraction = -1.0
        else:
            neg_fee_fraction = neg_total_fees / self.financials.totals.pos_audiobook_sales
        self.financials.pos_new_balance_owed += self.pos_balance_owed
        LOG.info("We paid %.2f%% in total fees", -neg_fee_fraction * 100)

    def generate_report(self, path: Path):
        now = datetime.now(UTC)
        # Generating a report here for the client, so positive and negative values are coded from his perspective.
        # This is in the HTML only. The code, the variable names, are coded from our perspective.
        with path.open("w", encoding="utf-8") as file_obj:
            file_obj.write("""
<html>
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Audiobook Royalty Report</title>
        <style>
            * {
                box-sizing: border-box;
            }

            html {
                font-family: "Trebuchet MS", Arial, sans-serif;
                color: #382d25;
                background: #f7f1e5;
            }

            body {
                max-width: 64rem;
                margin: 2rem auto;
                padding: 2rem;
                border: 1px solid #e8dcc6;
                border-top: 0.4rem solid #f5b51b;
                border-radius: 0.75rem;
                background: #fffdf8;
                box-shadow: 0 1rem 2.5rem rgb(63 45 26 / 10%);
                line-height: 1.65;
            }

            h1 {
                margin: 0 0 1rem;
                color: #405b6b;
                line-height: 1.2;
            }

            .report-header {
                display: flex;
                align-items: center;
                gap: 1.25rem;
            }

            .report-header img {
                width: 6rem;
                height: auto;
                flex-shrink: 0;
            }

            .report-header h1 {
                margin-bottom: 0.25rem;
            }

            a {
                color: #405b6b;
                overflow-wrap: anywhere;
            }

            a:hover {
                color: #d98e00;
            }

            .section-title {
                margin: 1.75rem 0 0.5rem;
                color: #405b6b;
                font-weight: bold;
            }

            .table-wrap {
                overflow-x: auto;
                margin-bottom: 1.5rem;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                text-align: left;
            }

            th, td {
                padding: 0.65rem 0.8rem;
                border-bottom: 1px solid #e8dcc6;
            }

            th {
                color: #405b6b;
                background: #fffaf0;
                white-space: nowrap;
            }

            td:not(:nth-child(2)) {
                white-space: nowrap;
            }

            .sales-table th:nth-child(n+3),
            .sales-table td:nth-child(n+3),
            .payments-table th:last-child,
            .payments-table td:last-child {
                text-align: right;
            }

            .payments-table th:last-child {
                width: 1%;
            }

            .sales-table th:first-child,
            .payments-table th:first-child {
                width: 1%;
            }

            hr {
                margin: 1.5rem 0;
                border: 0;
                border-top: 1px solid #e8dcc6;
            }

            .payment-note {
                margin: 1.5rem 0;
                padding: 1rem;
                border-left: 0.3rem solid #f5b51b;
                background: #fffaf0;
                overflow-wrap: anywhere;
            }

            @media (max-width: 40rem) {
                body {
                    margin: 1rem;
                    padding: 1.25rem;
                }
            }

            @media print {
                html, body {
                    background: white;
                }

                body {
                    max-width: none;
                    margin: 0;
                    padding: 0;
                    border: 0;
                    box-shadow: none;
                }

                .table-wrap {
                    overflow: visible;
                }
            }
        </style>
    </head>
    <body>
        <div class="report-header">
            <img src="https://gre7g.com/static/images/gre7g-small.png" alt="Gre7g's Bookshop" />
            <div>
                <h1>Gre7g&rsquo;s Bookshop</h1>
                <div><a href="https://gre7g.com">https://gre7g.com</a></div>
            </div>
        </div>
        <h2>Audiobook Royalty Report</h2>
""")
            file_obj.write(f"""
        <div>Reporting date: <span>{now.strftime('%Y-%m-%d')}</span></div>
        <div>Reporting start: <span>{self.month_start.strftime('%Y-%m-%d')}</span></div>
        <div>Reporting end: <span>{self.month_end.strftime('%Y-%m-%d')}</span></div>
        <div class="section-title">Sales during reporting period:</div>
        <div class="table-wrap">
        <table class="sales-table" width="100%">
            <tr><th>Date</th><th>Item</th><th>Paid</th><th>PayPal Fees</th><th>Income</th></tr>
""")
            if self.financials.audiobook_sales:
                for sale in self.financials.audiobook_sales:
                    file_obj.write(f"""
                <tr>
                    <td>{sale.timestamp.strftime('%Y-%m-%d')}</td>
                    <td>{sale.name}</td>
                    <td>${sale.pos_ext_cost:.2f}</td>
                    <td style="color: #c0392b;">(-${-sale.neg_paypal_fee_frac:.2f})</td>
                    <td>${sale.pos_ext_cost+sale.neg_paypal_fee_frac:.2f}</td>
                </tr>
    """)
            else:
                file_obj.write("<tr><td colspan='5'>No sales reported.</td></tr>")
            file_obj.write(f"""
        </table>
        </div>
        <div class="section-title">Payments sent during reporting period:</div>
        <div class="table-wrap">
        <table class="payments-table" width="100%">
            <tr><th>Date</th><th>Transaction ID</th><th>Amount</th></tr>
""")
            if self.financials.payments_sent:
                for payment in self.financials.payments_sent:
                    file_obj.write(f"""
            <tr>
                <td>{payment.timestamp.strftime('%Y-%m-%d')}</td>
                <td>
                    <a href="https://www.paypal.com/payments/payouts/details/{payment.transaction_id}"
                        >{payment.transaction_id}</a
                    >
                </td>
                <td>${-payment.neg_amount:.2f}</td> <!-- positive from his perspective -->
            </tr>
""")
            else:
                file_obj.write("""<tr><td colspan='3' style="text-align: left">No payments sent.</td></tr>""")
            pos_prev_balance_owed = abs(self.financials.pos_prev_balance_owed)
            pos_new_balance_owed = abs(self.financials.pos_new_balance_owed)
            pos_audiobook_paypal_fees = abs(self.financials.totals.neg_audiobook_paypal_fees)
            pos_total_payments_sent = abs(self.financials.totals.neg_payments_sent)
            file_obj.write(f"""
        </table>
        </div>
        <table class="summary" width="100%" cellpadding="0" cellspacing="0" 
            style="width: 100%; border-collapse: collapse;">
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;"
                >
                    Item sales:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    ${self.financials.totals.pos_audiobook_sales:.2f}
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;">
                    PayPal fees:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    <span style="color: #c0392b;">(-${pos_audiobook_paypal_fees:.2f})</span>
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;">
                    AWS fees:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    <span style="color: #c0392b;">(-${-self.financials.totals.neg_aws_fees:.2f})</span>
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;"
                >
                    Net income:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    ${self.financials.totals.pos_net_audiobook_sales:.2f}
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;">
                    Royalties ({ROYALTY_FRACTION*100:.0f}%):
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    ${self.financials.totals.pos_royalty_share:.2f}
                </td>
            </tr>
            <tr>
                <td align="right"
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;"
                >
                    Carryover balance due to client from previous period:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    ${pos_prev_balance_owed:.2f}
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;"
                >
                    Total paid:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    <span style="color: #c0392b;">(-${pos_total_payments_sent:.2f})</span>
                </td>
            </tr>
            <tr>
                <td align="right" 
                    style="border: 0; padding: 2px 16px 2px 0; text-align: right; font-size: 16px; line-height: 1.65;"
                >
                    Balance due to client:
                </td>
                <td align="right" width="1%" nowrap 
                    style="border: 0; padding: 2px 13px 2px 0; text-align: right; white-space: nowrap; font-size: 16px; line-height: 1.65;"
                >
                    ${pos_new_balance_owed:.2f}
                </td>
            </tr>
        </table>
        <table class="payment-note" width="100%" cellpadding="0" cellspacing="0"
            style="width: 100%; margin: 24px 0; padding: 0; border: 0; background: transparent; border-collapse: collapse;"
        >
            <tr>
                <td style="padding: 16px; border: 0; border-left: 5px solid #f5b51b; background: #fffaf0; font-size: 16px; line-height: 1.65; overflow-wrap: anywhere;">
                    A payment of ${pos_new_balance_owed:.2f} will be sent via PayPal to
                    <span style="font-family: monospace; font-size: 1.2em">beckleytowers@gmail.com</span>.
                </td>
            </tr>
        </table>
        <div>Thank you for your hard work, and I'm looking forward to future projects with you guys!</div>
    </body>
</html>
""")

    def write_audit(self):
        """Write the month's royalties report to audit"""
        assert not self.report_written
        LOG.info("Writing royalties report to audit %r", self.financials)
        if self.live_fire:
            audit_log(AuditLogEvent.ROYALTY_CALCULATED, **self.financials.to_dict()).join()
            self.report_written = True

    def dump_human_legible(self):
        """Write totals to CLI in a human-legible format"""
        print(f"Royalty report {self.financials.period_start} to {self.financials.period_end}:")
        print(f"  Total sales: ${self.financials.totals.pos_sales:.2f}")
        print(f"    Total audiobook sales: ${self.financials.totals.pos_audiobook_sales:.2f}")
        print(f"  Total PayPal fees: -${abs(self.financials.totals.neg_paypal_fees):.2f}")
        print(f"    PayPal fees on audiobook sales: -${abs(self.financials.totals.neg_audiobook_paypal_fees):.2f}")
        print(f"  Total AWS fees: -${abs(self.financials.totals.neg_aws_fees):.2f}")
        print(f"  Royalty share: ${self.financials.totals.pos_royalty_share:.2f}")
        print(f"  Royalty payments send: -${abs(self.financials.totals.neg_payments_sent):.2f}")


def main():
    logging.basicConfig(level=logging.INFO)

    os.environ[CONSTANTS.ENV_VAR_NAMES.AUDIT_LOG_STORAGE] = AUDIT_BUCKET
    parser = ArgumentParser()
    parser.add_argument("-l", "--live-fire", action="store_true", help="Create audit log entries")
    args = parser.parse_args()

    now = datetime.now()
    start_of_this_month = datetime(now.year, now.month, 1)
    end_of_last_month = start_of_this_month - timedelta(microseconds=1)
    start_of_last_month = datetime(end_of_last_month.year, end_of_last_month.month, 1)
    calculator = RoyaltyCalculator(start_of_last_month, end_of_last_month, args.live_fire)

    calculator.fetch_aws_fees()
    calculator.find_payments_sent(os.getenv(PAYMENT_EMAIL))  # noqa
    calculator.scan_audit_records()
    calculator.create_payment_entries()
    calculator.find_audiobook_sales()
    calculator.calculate_totals()
    calculator.calculate_royalties()
    calculator.generate_report(Path(__file__).parents[1] / "notes" / "generated_report.html")
    if calculator.live_fire:
        calculator.write_audit()
    calculator.dump_human_legible()


if __name__ == "__main__":
    main()
