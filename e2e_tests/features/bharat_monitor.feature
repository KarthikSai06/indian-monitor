Feature: Bharat Monitor Quality Assurance Suite
  As a QA Engineer
  I want to verify backend APIs, RBAC security, and UI frontend workflows
  So that Bharat Monitor maintains high availability, data integrity, and resilience

  # ── API Health & Data Ingestion ──────────────────────────────────────────────
  @api @smoke
  Scenario: Verify backend health status and RSS feed cache
    When I send a GET request to "/api/health"
    Then the response status code should be 200
    And the response body should contain status "ok"
    And the uptime should be greater than 0

  @api @news
  Scenario: Validate real-time news retrieval and pagination
    When I send a GET request to "/api/news/national?page=1&limit=10"
    Then the response status code should be 200
    And the response should contain a list of articles
    And each article should have an "id", "title", and "link"

  # ── RBAC Security Testing ───────────────────────────────────────────────────
  @security @rbac
  Scenario: Unauthorized access to VIP intelligence must be rejected
    When I send a GET request to "/api/vip/insights" without authentication
    Then the response status code should be 401
    And the response body should contain error message

  # ── Weather & Markets API ───────────────────────────────────────────────────
  @api @weather
  Scenario: Verify 7-day weather forecast for major cities
    When I send a GET request to "/api/weather/delhi"
    Then the response status code should be 200
    And the weather data should include current temperature and 7-day forecast

  # ── Frontend UI Workflows ───────────────────────────────────────────────────
  @ui @e2e
  Scenario: Verify Home dashboard loads with navbar and search
    Given I navigate to the Bharat Monitor web app
    Then the page title should contain "Bharat Monitor" or "Intelligence"
    And the navigation bar should be visible
