Feature: Features section navigation
  # The navigation bar includes a link to the features section.
  # Clicking this link should scroll the user to the part of the
  # page detailing the app's standout capabilities.

  Scenario: User navigates to the features section using the navigation bar
    Given the user is on the Adibasa home page
    When the user clicks "Fitur" in the navigation bar
    Then the "Fitur Unggulan Kami" heading becomes visible