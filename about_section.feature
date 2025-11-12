Feature: About section navigation
  # The landing page provides an "Apa itu Adibasa?" button
  # that scrolls visitors to the section explaining the
  # purpose of the application.

  Scenario: User clicks the "Apa itu Adibasa?" button
    Given the user is on the Adibasa home page
    When the user clicks "Apa itu Adibasa?"
    Then the page scrolls to the "Apa itu Adibasa?" section
    And the "Apa itu Adibasa?" heading is visible