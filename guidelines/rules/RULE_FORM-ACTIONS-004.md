# Rule Card

## Metadata
- rule_id: FORM-ACTIONS-004
- title: Skip actions must always use ghost button style
- status: draft
- owner:
- priority: P1
- severity: error
- scope: forms | buttons

## Intent
- business_goal: Prevent optional "Skip" actions from competing with completion CTAs.
- ux_goal: Keep "Skip" visibly low-emphasis so users can easily identify the primary path.

## Conditions (when rule applies)
- condition_1: Form action group contains a button with skip intent (text "Skip", localized equivalent, or semantic role skip).
- condition_2: Applies to MainButton in mobile and desktop layouts.
- condition_3: Applies regardless of color selection.

## Must
- must_1: Every Skip action must use `style="ghost"`.
- must_2: Skip action should be placed below primary action on mobile and to the left of primary action on desktop unless product flow requires otherwise.

## Must Not
- must_not_1: Do not render Skip with `style="solid"`.
- must_not_2: Do not render Skip with `style="outline"`.

## Fallback
- fallback_if_conflict: If legal or business requirements force higher emphasis for Skip, require explicit product/design approval and document the exception.
- fallback_if_missing_data: If action intent is ambiguous but label includes "Skip", treat it as skip intent and enforce ghost style.

## Evidence
- source_component: src/app/components/design-kit/MainButton.tsx (styles: solid/outline/ghost)
- source_token: `--mapped-text-success`, `--mapped-text-disabled` (ghost-state tokenized text behavior)
- source_doc: RULE_FORM-ACTIONS-001.md, RULE_FORM-ACTIONS-002.md

## Validation Mapping
- validator_check_id: CHECK-FORM-ACTIONS-004
- expected_failure_message: "Skip action must use MainButton with style=ghost."
- autofix_policy: suggest-only

## Examples
- positive_example: `<MainButton text="Skip" style="ghost" color="neutral-dark" />`
- negative_example: `<MainButton text="Skip" style="solid" color="primary" />`

## Approval
- proposed_by:
- reviewed_by:
- approved_by:
- approved_at:
