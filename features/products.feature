Feature: Products page

  Scenario Outline: Products page shows the "<category>" category
    Given I open the products page
    Then I see the category "<category>"

    Examples:
      | category                    |
      | Police i stalci za gramofon |
      | Police i stalci za ploče    |
      | Stalci za zvučnike          |
      # | Retro lampe i lusteri       |
      # | Pomoćni stočići             |

  Scenario Outline: Opening "<categoryName>" from the products index navigates to the right category page
    Given I open the products page
    When I open the "<categoryName>" category
    Then I am on the "<productCategory>" category page

    Examples:
      | categoryName                 | productCategory    |
      | Police i stalci za gramofon  | turntable-shelves  |
      | Police i stalci za ploče     | record-storage     |
      | Stalci za zvučnike           | audio-equipment    |
      # | Retro lampe i lusteri        | retro-lamps        |
      # | Pomoćni stočići              | side-tables        |
