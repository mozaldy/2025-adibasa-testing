Feature: Call to action directs users to the Play Store
  # Visitors should be able to click the primary call‑to‑action and
  # arrive at the Google Play listing for the Adibasa application.

  Scenario: User checks call to action link
    Given the user navigates to "https://adibasa.app"
    When the user looks at the "Mulai Sekarang" link
    Then the link directs to the Google Play store