Feature: Category page

  Scenario Outline: "<categoryName>" category shows products
    Given I open the "<productCategory>" category page
    Then I see the category heading "<categoryName>"
    And I see the products

    Examples:
      | productCategory   | categoryName                |
      | turntable-shelves | Police i stalci za gramofon |
      | record-storage    | Police i stalci za ploče    |
      | audio-equipment   | Stalci za zvučnike          |
      # | retro-lamps       | Retro lampe i lusteri       |
      # | side-tables       | Pomoćni stočići             |

  Scenario Outline: Order button is enabled for "<model>"
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    Then the order button is enabled

    Examples:
      | productCategory   | model               |
      | turntable-shelves | Spin & Store        |
      | turntable-shelves | Industrial Deck     |
      | turntable-shelves | Vertical Vibe       |
      | turntable-shelves | Groove Cube         |
      | turntable-shelves | Vertical Vibe Glass |
      | turntable-shelves | Turntable Stand     |
      | turntable-shelves | Industrial Deck XL  |
      | turntable-shelves | Long Play           |
      | record-storage    | Flip Box            |
      | record-storage    | Record Bar          |
      | record-storage    | Record Box          |
      | record-storage    | Record Stand        |
      | audio-equipment   | VISOKI STALCI ZA ZVUČNIKE |
      | audio-equipment   | VISOKI STALCI ZA ZVUČNIKE V2 |
      | audio-equipment   | STONI STALAK ZA ZVUČNIK |
      | audio-equipment   | STALAK ZA ZVUČNIK BEZ POSTOLJA |
      | audio-equipment   | STALAK SA METALNOM PLOČOM |
      | audio-equipment   | STALAK ZA ZVUČNIK- CRNI METAL |
      | audio-equipment   | STALAK ZA ZVUČNIK- DRVO/METAL |
      | audio-equipment   | POSTOLJE ZA ZVUČNIK |
      | audio-equipment   | STALAK SA DEBELOM HRASTOVOM PLOČOM |
      | audio-equipment   | NIZAK STALAK ZA PODNE ZVUČNIKE PUNJEN KVARCNIM PESKOM |
      | audio-equipment   | VISOKI METALNI STALAK ZA ZVUČNIKE SA PODESIVIM STOPICAMA |
      | audio-equipment   | NIZAK METALNI STALAK ZA ZVUČNIKE SA NAGIBOM I ŠILJCIMA |
      | audio-equipment   | STALAK ZA KEF ZVUČNIKE |
      # | retro-lamps       | Industrijski luster |
      # | retro-lamps       | INDUSTRIJSKA STONA LAMPA |
      # | retro-lamps       | RETRO DRVENA LAMPA |
      # | retro-lamps       | LAMPA SA ABAŽUROM OD KANAPA |
      # | retro-lamps       | INDUSTRIJSKA LAMPA 'Z-LINE' |
      # | side-tables       | STOČIĆ - GRIFOVANI METAL |
      # | side-tables       | STOČIĆ - DRVENA PODLOGA |
      # | side-tables       | STOČIĆ - HRASTOV KOMAD |

  Scenario: Order button is disabled for discontinued "The Master Stack"
    Given I open the "turntable-shelves" category page
    When I find the "The Master Stack" product
    Then the order button shows "NIJE NA STANJU" and is disabled

  Scenario Outline: Every product in "<categoryName>" shows an allowed stock status
    Given I open the "<productCategory>" category page
    Then every product shows an allowed stock status

    Examples:
      | productCategory   | categoryName                |
      | turntable-shelves | Police i stalci za gramofon |
      | record-storage    | Police i stalci za ploče    |
      | audio-equipment   | Stalci za zvučnike          |
      # | retro-lamps       | Retro lampe i lusteri       |
      # | side-tables       | Pomoćni stočići             |

  Scenario Outline: Every product in "<categoryName>" has a photo that loads
    Given I open the "<productCategory>" category page
    Then every product has a loaded photo

    Examples:
      | productCategory   | categoryName                |
      | turntable-shelves | Police i stalci za gramofon |
      | record-storage    | Police i stalci za ploče    |
      | audio-equipment   | Stalci za zvučnike          |

  Scenario Outline: Every product in "<categoryName>" has a description
    Given I open the "<productCategory>" category page
    Then every product has a description

    Examples:
      | productCategory   | categoryName                |
      | turntable-shelves | Police i stalci za gramofon |
      | record-storage    | Police i stalci za ploče    |
      | audio-equipment   | Stalci za zvučnike          |

    Scenario Outline: Category tabs open the "<categoryName>" category
    Given I open the "turntable-shelves" category page
    When I open the "<categoryName>" or "<mobileCategoryName>" category tab
    Then the "<productCategory>" category tab has opened
    And I see the category heading "<categoryName>"

    Examples:
      | productCategory | categoryName             | mobileCategoryName |
      | record-storage  | Police i stalci za ploče | Police za ploče    |
      | audio-equipment | Stalci za zvučnike       | Stalci za zvučnike |

  # The quiz itself lives in quiz.feature. This page only owns its entry point.
  Scenario: The quiz is offered on the turntable-shelves category page
    Given I open the "turntable-shelves" category page
    Then the quiz button is shown

  Scenario Outline: The quiz is not offered on the "<productCategory>" category page
    Given I open the "<productCategory>" category page
    Then the quiz button is not shown

    Examples:
      | productCategory |
      | audio-equipment |
      | record-storage  |
      # | retro-lamps     |
      # | side-tables     |

  Scenario Outline: Materials are shown for "<model>"
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    Then materials are shown

    Examples:
      | productCategory   | model                    |
      | turntable-shelves | Spin & Store             |
      | audio-equipment   | POSTOLJE ZA ZVUČNIK      |
      # | retro-lamps       | Industrijski luster      |
      # | side-tables       | STOČIĆ - GRIFOVANI METAL |

  # retro-lamps and side-tables are made to order and don't list dimensions upfront.
  Scenario Outline: Dimensions are shown for "<model>"
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    Then dimensions are shown

    Examples:
      | productCategory   | model               |
      | turntable-shelves | Spin & Store        |
      | audio-equipment   | POSTOLJE ZA ZVUČNIK |

  # audio-equipment, retro-lamps and side-tables are made to order and don't list a price upfront.
  Scenario Outline: Price is shown for "<model>"
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    Then the price is shown

    Examples:
      | productCategory   | model               |
      | turntable-shelves | Spin & Store        |

  # The order modal is the only checkout the site has. It is shared with the quiz, so its
  # page object is pages/OrderModal.ts. The email form is always intercepted - the EmailJS
  # route is blocked globally in the fixture and taken over by OrderModal to inspect it.
  @critical
  Scenario Outline: Ordering "<model>" opens the order modal with every order channel
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    And I start ordering it
    Then the order modal is open for "<model>"
    And the order modal offers WhatsApp, phone and email for "<model>"

    Examples:
      | productCategory   | model               |
      | turntable-shelves | Spin & Store        |
      | record-storage    | Flip Box            |
      | audio-equipment   | POSTOLJE ZA ZVUČNIK |

  Scenario: Closing the order modal leaves the product orderable
    Given I open the "turntable-shelves" category page
    When I find the "Spin & Store" product
    And I start ordering it
    And I close the order modal
    Then the order modal is closed
    And the order button is enabled

  @critical
  Scenario: The order form is prefilled with the product being ordered
    Given I open the "turntable-shelves" category page
    When I find the "Spin & Store" product
    And I start ordering it
    And I choose to order by email
    Then the order form asks for my details and mentions "Spin & Store"

  @critical
  Scenario Outline: Ordering "<model>" by email sends it to the studio
    Given I open the "<productCategory>" category page
    When I find the "<model>" product
    And I start ordering it
    And I choose to order by email
    And I send the order inquiry
    Then the studio receives an inquiry for "<model>"

    Examples:
      | productCategory   | model        |
      | turntable-shelves | Spin & Store |
      | record-storage    | Flip Box     |

  Scenario: Going back from the order form sends nothing
    Given I open the "turntable-shelves" category page
    When I find the "Spin & Store" product
    And I start ordering it
    And I choose to order by email
    And I go back to the order channels
    Then the order modal offers WhatsApp, phone and email for "Spin & Store"
    And no inquiry was sent

  # Guards the global block added for the newsletter endpoint, before any newsletter scenario
  # is written. The probe is a GET, which writes nothing even if the block ever breaks.
  Scenario: No test can reach the newsletter endpoint
    Given I open the "turntable-shelves" category page
    Then a request to the newsletter endpoint is blocked
