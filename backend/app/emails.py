"""Luxury branded transactional emails.

If SMTP is configured, emails are delivered; otherwise they are persisted to the
EmailLog table so the concierge team can review them from the admin dashboard.
"""

import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from sqlmodel import Session

from .config import settings
from .models import EmailLog

BLACK = "#0D0D0D"
STONE = "#ADA295"
IVORY = "#F3F0EA"


def _wrap(title: str, body_html: str, cta_label: str = "", cta_url: str = "") -> str:
    cta = ""
    if cta_label and cta_url:
        cta = (
            f'<a href="{cta_url}" style="display:inline-block;margin-top:28px;padding:14px 34px;'
            f"background:{IVORY};color:{BLACK};text-decoration:none;letter-spacing:2px;"
            f'font-size:12px;text-transform:uppercase;">{cta_label}</a>'
        )
    return f"""\
<div style="background:{BLACK};padding:56px 24px;font-family:Helvetica,Arial,sans-serif;">
  <div style="max-width:520px;margin:0 auto;">
    <div style="color:{IVORY};letter-spacing:10px;font-size:22px;font-weight:300;">N U B A</div>
    <div style="color:{STONE};letter-spacing:4px;font-size:10px;text-transform:uppercase;margin-top:6px;">
      Private Access. Worldwide.
    </div>
    <div style="height:1px;background:{STONE};opacity:.3;margin:36px 0;"></div>
    <h1 style="color:{IVORY};font-weight:300;font-size:26px;letter-spacing:1px;margin:0 0 18px;">{title}</h1>
    <div style="color:{STONE};font-size:15px;line-height:1.8;font-weight:300;">{body_html}</div>
    {cta}
    <div style="height:1px;background:{STONE};opacity:.3;margin:40px 0 20px;"></div>
    <div style="color:{STONE};opacity:.6;font-size:11px;letter-spacing:1px;line-height:1.7;">
      Discreet by design. This message was intended for a member of the NUBA network.<br/>
      Marbella · Ibiza · Monaco · Dubai · Malta · Saint-Tropez · Mykonos
    </div>
  </div>
</div>"""


def _template(name: str, ctx: dict) -> tuple[str, str]:
    first = (ctx.get("name") or "").split(" ")[0] or "there"
    if name == "application_received":
        subject = "Your application to NUBA is under review"
        body = _wrap(
            "Your application is under review",
            f"<p>Dear {first},</p><p>Thank you for applying for access to the NUBA network. "
            "Our concierge is reviewing your request with the discretion it deserves. "
            "You will hear from us privately once a decision has been made.</p>"
            "<p>Access is intentionally limited.</p>",
        )
    elif name == "application_approved":
        subject = "Welcome to NUBA — your access is granted"
        body = _wrap(
            "Access granted",
            f"<p>Dear {first},</p><p>It is our pleasure to welcome you to NUBA. "
            "Your private client dashboard is now open. From here you can track your request, "
            "exchange messages with your concierge and review tailored proposals.</p>",
            "Enter your dashboard",
            ctx.get("portal_url", "#"),
        )
    elif name == "application_rejected":
        subject = "Regarding your NUBA application"
        body = _wrap(
            "A note on your application",
            f"<p>Dear {first},</p><p>Thank you for your interest in NUBA. "
            "After careful consideration we are unable to extend access at this time. "
            "We hope to have the opportunity to welcome you in the future.</p>",
        )
    elif name == "waitlist":
        subject = "You have been placed on the NUBA waiting list"
        body = _wrap(
            "Access is currently limited",
            f"<p>Dear {first},</p><p>Demand within the network is exceptional at present. "
            "Your application has been placed on our waiting list and will be prioritised as access opens.</p>",
        )
    elif name == "proposal_ready":
        subject = "A proposal awaits you at NUBA"
        body = _wrap(
            "Your proposal is ready",
            f"<p>Dear {first},</p><p>Your concierge has prepared a bespoke proposal: "
            f"<strong style=\"color:{IVORY}\">{ctx.get('proposal_title','')}</strong>. "
            "Please review and confirm at your convenience.</p>",
            "Review proposal",
            ctx.get("portal_url", "#"),
        )
    elif name == "experience_confirmed":
        subject = "Your NUBA experience is confirmed"
        body = _wrap(
            "Everything is arranged",
            f"<p>Dear {first},</p><p>Your experience is confirmed. "
            "Our team will be in touch with the final details. We look forward to hosting you.</p>",
        )
    else:
        subject = "A message from NUBA"
        body = _wrap("A message from NUBA", f"<p>Dear {first},</p><p>{ctx.get('body','')}</p>")
    return subject, body


def send_email(session: Session, to_email: str, template: str, ctx: dict) -> EmailLog:
    subject, body = _template(template, ctx)
    delivered = False
    if settings.smtp_host:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.smtp_from
            msg["To"] = to_email
            msg.attach(MIMEText(body, "html"))
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
                server.starttls()
                if settings.smtp_user:
                    server.login(settings.smtp_user, settings.smtp_password)
                server.sendmail(settings.smtp_from, [to_email], msg.as_string())
            delivered = True
        except Exception:
            delivered = False

    log = EmailLog(to_email=to_email, subject=subject, template=template, body=body, delivered=delivered)
    session.add(log)
    session.commit()
    session.refresh(log)
    return log
