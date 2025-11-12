Feature: Adibasa Home Page
  # This feature describes the high‑level expectations for the
  # marketing landing page. It ensures the page loads correctly and
  # displays the primary call‑to‑action elements to visitors.

  Scenario: User visits the home page
    Given the user navigates to "https://adibasa.app"
    Then the page title contains "Adibasa"
    And the hero section contains the text "Belajar Bahasa Jawa"
    And there is a "Mulai Sekarang" button
    And there is an "Apa itu Adibasa?" button