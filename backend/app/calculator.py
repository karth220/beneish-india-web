"""Core Beneish M-Score calculation engine (8-variable & 5-variable models)."""

from __future__ import annotations

from typing import Iterable, Optional

from app.models import (
    BeneishAnalysis,
    CompanyMetadata,
    ComponentDetail,
    FinancialYearInput,
)

THRESHOLD_8_VAR = -1.78
THRESHOLD_CONSERVATIVE = -2.22
NEUTRAL_BASELINE_8 = -2.48  # M8 when DSRI..LVGI = 1.0 and TATA = 0.0

INAPPLICABLE_SECTORS = (
    "financial services",
    "financials",
    "banking",
    "insurance",
)
INAPPLICABLE_INDUSTRY_KEYWORDS = (
    "bank",
    "insurance",
    "nbfc",
    "financial",
    "credit services",
    "capital markets",
    "asset management",
)

# Metadata per index: (full_name, coeff_8v, neutral_val, non_manip_mean, manip_mean, flag_threshold, formula, description)
COMPONENT_SPECS: dict[str, tuple[str, float, float, float, float, float, str, str]] = {
    "DSRI": (
        "Days Sales in Receivables Index",
        0.920,
        1.0,
        1.031,
        1.465,
        1.031,
        "(Receivablesₜ / Salesₜ) ÷ (Receivablesₜ₋₁ / Salesₜ₋₁)",
        "Tracks whether receivables are growing disproportionately faster than revenue, a classic sign of premature revenue booking or looser credit.",
    ),
    "GMI": (
        "Gross Margin Index",
        0.528,
        1.0,
        1.014,
        1.193,
        1.041,
        "Gross Marginₜ₋₁ ÷ Gross Marginₜ",
        "Values above 1.0 indicate shrinking gross margins, which historically increases management pressure to smooth or inflate earnings.",
    ),
    "AQI": (
        "Asset Quality Index",
        0.404,
        1.0,
        1.039,
        1.254,
        1.039,
        "[1 − (CAₜ + PP&Eₜ + LTIₜ) / TAₜ] ÷ [1 − (CAₜ₋₁ + PP&Eₜ₋₁ + LTIₜ₋₁) / TAₜ₋₁]",
        "Measures the growth of non-current soft assets (intangibles, deferred costs); ratios > 1.04 can signal aggressive cost capitalization.",
    ),
    "SGI": (
        "Sales Growth Index",
        0.892,
        1.0,
        1.134,
        1.607,
        1.134,
        "Salesₜ ÷ Salesₜ₋₁",
        "High growth is not itself manipulation, but rapid top-line expansion strains internal controls and raises expectations to sustain earnings.",
    ),
    "DEPI": (
        "Depreciation Index",
        0.115,
        1.0,
        1.001,
        1.077,
        1.001,
        "[Depₜ₋₁ / (PP&Eₜ₋₁ + Depₜ₋₁)] ÷ [Depₜ / (PP&Eₜ + Depₜ)]",
        "Values > 1.0 indicate depreciation slowed relative to fixed assets—potentially extending useful lives to artificially boost profit.",
    ),
    "SGAI": (
        "SG&A Expense Index",
        -0.172,
        1.0,
        1.054,
        1.041,
        1.054,
        "(SG&Aₜ / Salesₜ) ÷ (SG&Aₜ₋₁ / Salesₜ₋₁)",
        "Captures rising selling, general, and administrative overhead relative to sales, pointing to declining operating efficiency.",
    ),
    "LVGI": (
        "Leverage Index",
        -0.327,
        1.0,
        1.037,
        1.111,
        1.037,
        "[(CLₜ + LTDₜ) / TAₜ] ÷ [(CLₜ₋₁ + LTDₜ₋₁) / TAₜ₋₁]",
        "Values > 1.04 reflect rising total debt and liabilities relative to assets, increasing debt-covenant incentives.",
    ),
    "TATA": (
        "Total Accruals to Total Assets",
        4.679,
        0.0,
        0.018,
        0.031,
        0.018,
        "(Net Incomeₜ − Operating Cash Flowₜ) ÷ Total Assetsₜ",
        "Measures the gap between accounting profit and actual operating cash flow; higher positive accruals signal lower earnings quality.",
    ),
}


def is_financial_sector(sector: Optional[str], industry: Optional[str]) -> bool:
    """Return True if the company belongs to banking, NBFC, insurance, or financial services."""
    if sector and sector.strip().lower() in INAPPLICABLE_SECTORS:
        return True
    if industry:
        ind = industry.strip().lower()
        return any(kw in ind for kw in INAPPLICABLE_INDUSTRY_KEYWORDS)
    return False


def classify_m_score(m_score_8: float) -> tuple[bool, str, str]:
    """Return (is_likely_manipulator, risk_tier, human_label)."""
    if m_score_8 > THRESHOLD_8_VAR:
        return True, "high", "Likely Manipulator (Red Flag)"
    if m_score_8 >= THRESHOLD_CONSERVATIVE:
        return False, "watch", "Borderline / Watchlist"
    return False, "low", "Unlikely Manipulator (Low Risk)"


def calculate_beneish_m_score(
    company: CompanyMetadata,
    current: FinancialYearInput,
    prior: FinancialYearInput,
    *,
    include_lt_investments_in_aqi: bool = True,
    extra_warnings: Optional[Iterable[str]] = None,
) -> BeneishAnalysis:
    """Compute the 8-variable and 5-variable Beneish M-Score and full diagnostics."""
    if current.revenue <= 0 or prior.revenue <= 0:
        raise ValueError("Revenue must be positive for both fiscal years.")
    if current.total_assets <= 0 or prior.total_assets <= 0:
        raise ValueError("Total Assets must be positive for both fiscal years.")

    warnings: list[str] = []
    imputed: list[str] = []

    # 1. DSRI
    rec_t = max(0.0, current.receivables) / current.revenue
    rec_prev = max(0.0, prior.receivables) / prior.revenue
    if rec_prev <= 1e-12:
        dsri = 1.0
        imputed.append("DSRI")
        warnings.append(
            f"Prior-year receivables ({prior.fiscal_year}) were zero or unavailable; DSRI set to neutral 1.0."
        )
    else:
        dsri = rec_t / rec_prev

    # 2. GMI
    gm_t = current.effective_gross_profit / current.revenue
    gm_prev = prior.effective_gross_profit / prior.revenue
    if gm_t <= 1e-12 or gm_prev <= 1e-12:
        gmi = 1.0
        imputed.append("GMI")
        warnings.append(
            f"Non-positive gross margin detected (prior={gm_prev:.2%}, current={gm_t:.2%}); GMI set to neutral 1.0."
        )
    else:
        gmi = gm_prev / gm_t

    # 3. AQI
    lti_t = max(0.0, current.long_term_investments) if include_lt_investments_in_aqi else 0.0
    lti_prev = max(0.0, prior.long_term_investments) if include_lt_investments_in_aqi else 0.0
    aq_t = max(0.0, 1.0 - (current.current_assets + current.net_ppe + lti_t) / current.total_assets)
    aq_prev = max(0.0, 1.0 - (prior.current_assets + prior.net_ppe + lti_prev) / prior.total_assets)
    if aq_prev <= 1e-9:
        aqi = 1.0
        imputed.append("AQI")
        warnings.append(
            f"Prior-year non-current soft assets ratio ({prior.fiscal_year}) was ~0; AQI set to neutral 1.0."
        )
    else:
        aqi = aq_t / aq_prev

    # 4. SGI
    sgi = current.revenue / prior.revenue

    # 5. DEPI
    dep_t = abs(current.depreciation)
    dep_prev = abs(prior.depreciation)
    denom_t = max(0.0, current.net_ppe) + dep_t
    denom_prev = max(0.0, prior.net_ppe) + dep_prev
    if dep_t <= 1e-12 or dep_prev <= 1e-12 or denom_t <= 1e-12 or denom_prev <= 1e-12:
        depi = 1.0
        imputed.append("DEPI")
        warnings.append(
            "Depreciation or PP&E data was zero/missing for at least one period; DEPI set to neutral 1.0."
        )
    else:
        depi = (dep_prev / denom_prev) / (dep_t / denom_t)

    # 6. SGAI
    if (
        current.sga_expense is None
        or prior.sga_expense is None
        or current.sga_expense <= 0
        or prior.sga_expense <= 0
    ):
        sgai = 1.0
        imputed.append("SGAI")
        warnings.append(
            "SG&A expense was not separately disclosed for both years (common under Ind-AS Schedule III); SGAI set to neutral 1.0."
        )
    else:
        sgai = (current.sga_expense / current.revenue) / (prior.sga_expense / prior.revenue)

    # 7. LVGI
    lev_t = (max(0.0, current.current_liabilities) + max(0.0, current.long_term_debt)) / current.total_assets
    lev_prev = (max(0.0, prior.current_liabilities) + max(0.0, prior.long_term_debt)) / prior.total_assets
    if lev_prev <= 1e-12:
        lvgi = 1.0
        imputed.append("LVGI")
        warnings.append(
            f"Prior-year leverage ({prior.fiscal_year}) was zero; LVGI set to neutral 1.0."
        )
    else:
        lvgi = lev_t / lev_prev

    # 8. TATA
    tata = (current.net_income - current.operating_cash_flow) / current.total_assets

    values = {
        "DSRI": dsri,
        "GMI": gmi,
        "AQI": aqi,
        "SGI": sgi,
        "DEPI": depi,
        "SGAI": sgai,
        "LVGI": lvgi,
        "TATA": tata,
    }

    m_score_8 = (
        -4.84
        + 0.920 * dsri
        + 0.528 * gmi
        + 0.404 * aqi
        + 0.892 * sgi
        + 0.115 * depi
        - 0.172 * sgai
        + 4.679 * tata
        - 0.327 * lvgi
    )
    m_score_5 = (
        -6.065
        + 0.823 * dsri
        + 0.906 * gmi
        + 0.593 * aqi
        + 0.717 * sgi
        + 0.107 * depi
    )

    if extra_warnings:
        warnings.extend(extra_warnings)

    if is_financial_sector(company.sector, company.industry):
        warnings.insert(
            0,
            "Financial/Banking/NBFC/Insurance sector detected: Beneish M-Score was designed for "
            "non-financial companies and is NOT reliable for banks, NBFCs, or insurers.",
        )

    imputed_set = set(imputed)
    components: list[ComponentDetail] = []
    for name, val in values.items():
        (
            full_name,
            coeff,
            neutral,
            non_manip_mean,
            manip_mean,
            flag_thresh,
            formula,
            desc,
        ) = COMPONENT_SPECS[name]
        is_imp = name in imputed_set
        components.append(
            ComponentDetail(
                name=name,
                full_name=full_name,
                value=round(val, 6),
                coefficient=coeff,
                neutral_value=neutral,
                weighted_value=round(coeff * val, 6),
                impact_vs_neutral=round(coeff * (val - neutral), 6),
                non_manipulator_mean=non_manip_mean,
                manipulator_mean=manip_mean,
                flag_threshold=flag_thresh,
                red_flag=(not is_imp) and (val > flag_thresh),
                imputed=is_imp,
                formula=formula,
                interpretation=desc,
            )
        )

    is_manip, risk_tier, risk_label = classify_m_score(m_score_8)

    return BeneishAnalysis(
        company=company,
        current_year=current,
        prior_year=prior,
        m_score_8=round(m_score_8, 4),
        m_score_5=round(m_score_5, 4),
        neutral_baseline_8=NEUTRAL_BASELINE_8,
        threshold_8=THRESHOLD_8_VAR,
        threshold_conservative=THRESHOLD_CONSERVATIVE,
        is_likely_manipulator=is_manip,
        risk_tier=risk_tier,
        risk_label=risk_label,
        imputed_fields=imputed,
        components=components,
        warnings=warnings,
    )
