# Rule Card

## Metadata
- rule_id: FORM-SURFACE-001
- title: Disabled surface must switch to dark variant inside card containers
- status: draft
- owner:
- priority: P1
- severity: error
- scope: forms | layout | inputs

## Intent
- business_goal: Preserve contrast and visual hierarchy when controls are disabled inside card-based form layouts.
- ux_goal: Disabled controls remain clearly distinguishable from active controls on card backgrounds.

## Conditions (when rule applies)
- condition_1: Parent form container background is `var(--mapped-surface-card)`.
- condition_2: A child control/container uses disabled background token `var(--mapped-surface-disabled)`.
- condition_3: Applies across all viewports and all form controls.

## Must
- must_1: Replace `var(--mapped-surface-disabled)` with `var(--mapped-surface-disabled-dark)` for disabled surfaces inside `--mapped-surface-card` containers.
- must_2: Keep other disabled-state tokens (text, border) aligned with the component's disabled design.

## Must Not
- must_not_1: Do not keep `var(--mapped-surface-disabled)` unchanged when parent is `var(--mapped-surface-card)`.
- must_not_2: Do not replace disabled surface with raw color values or non-token variables.

## Fallback
- fallback_if_conflict: If component-level API does not expose disabled-surface token override, create a mapped token alias at component level and route it to `--mapped-surface-disabled-dark` for card context.
- fallback_if_missing_data: If parent surface cannot be detected, default to existing `--mapped-surface-disabled` and emit warning for manual review.

## Evidence
- source_component: design-kit form controls using disabled background states (MainInput, MainDropdown, MainButton disabled variants)
- source_token: src/styles/tokens.css — `--mapped-surface-card`, `--mapped-surface-disabled`, `--mapped-surface-disabled-dark`
- source_doc: README.md (Token hierarchy), ui-forms.instructions.md (tokens only)

## Validation Mapping
- validator_check_id: CHECK-FORM-SURFACE-001
- expected_failure_message: "Disabled surface uses --mapped-surface-disabled inside --mapped-surface-card. Use --mapped-surface-disabled-dark."
- autofix_policy: suggest-only

## Examples
- positive_example: `<div style={{ background: 'var(--mapped-surface-card)' }}><input style={{ background: 'var(--mapped-surface-disabled-dark)' }} disabled /></div>`
- negative_example: `<div style={{ background: 'var(--mapped-surface-card)' }}><input style={{ background: 'var(--mapped-surface-disabled)' }} disabled /></div>`

## Approval
- proposed_by:
- reviewed_by:
- approved_by:
- approved_at:
