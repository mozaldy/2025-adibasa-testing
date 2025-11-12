Feature: Mini game challenge categories
  # The site offers several interactive challenge categories that
  # simulate mini‑games for learning Javanese.  Each category has a
  # corresponding description panel.  Selecting a category should
  # update the description to match the chosen mode.

  Background:
    Given the user is on the Adibasa home page
    And the user scrolls to the challenge categories

  Scenario: User selects the "Multiple Options" category
    When the user selects the "Multiple Options" category
    Then the description heading updates to "Multiple Options"

  Scenario: User selects the "Sentence Ordering" category
    When the user selects the "Sentence Ordering" category
    Then the description heading updates to "Sentence Ordering"

  Scenario: User selects the "Card Matching" category
    When the user selects the "Card Matching" category
    Then the description heading updates to "Card Matching"