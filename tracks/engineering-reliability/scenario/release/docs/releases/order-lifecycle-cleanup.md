# Order lifecycle cleanup

The latest release consolidated order status handling and stock movement logic. The order service now
uses a shared stock-direction helper for status transitions. The API behavior and response shapes
remain unchanged.

The test suite was reviewed for duplicate coverage while the transition tests were reorganized.
Run the full MonaSupply checks before deploying a follow-up.
