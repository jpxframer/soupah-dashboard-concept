import { expect, test, type Page } from "@playwright/test";

// The whole story, on desktop and on a phone: settle Harbour House, add the
// new statement after getting the faint figure wrong first, refresh, undo, and restart.

const netWorth = (page: Page) => page.locator("main .figure").first().locator(".sr-only");
const message = (page: Page) => page.locator("[role=status]");
const subtitle = (page: Page) => page.locator("main header h1 + p");
const visible = (page: Page, role: "button" | "link", name: string | RegExp) =>
  page.getByRole(role, { name }).filter({ visible: true }).first();

async function familyMenu(page: Page, item: string) {
  await visible(page, "button", /Soupah/).click();
  await page.getByRole("menuitem", { name: item }).click();
}

test("the full story, with the wrong amount first, a refresh and Restart", async ({ page }) => {
  await page.goto("/");
  await familyMenu(page, "Restart demo");

  // The start
  await expect(netWorth(page)).toHaveText("£137.00m");
  await expect(subtitle(page)).toHaveText("Everything the family owns, 3 things need review");

  // Settle Harbour House with the lender value
  await visible(page, "button", "Choose a value").click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  await panel.getByRole("radio", { name: /Lender valuation/ }).check();
  await panel.getByRole("button", { name: "Use £7.40m" }).click();
  await expect(panel).toBeHidden();
  await expect(message(page)).toContainText("Net worth went from £137.00m to £136.20m");
  await expect(netWorth(page)).toHaveText("£136.20m");
  await expect(subtitle(page)).toHaveText("Everything the family owns, 2 things need review");

  // What changed follows
  await visible(page, "link", "+£0.20m since October").click();
  await expect(page).toHaveURL(/\/changes$/);
  await expect(page.locator("main")).toContainText("Three holdings moved net worth");

  // Read the sample statement
  await page.goto("/add");
  await visible(page, "button", "Use the sample statement").click();
  await visible(page, "link", /Check the figures/).click({ timeout: 6_000 });
  await expect(page).toHaveURL(/\/add\/check$/);

  // The wrong amount first: it does not add up, and Add stays off
  const add = visible(page, "button", "Add to holdings");
  await page.getByRole("button", { name: "£800,000" }).click();
  await expect(page.locator("main")).toContainText("Does not add up");
  await expect(page.locator("main")).toContainText("£100,000");
  await expect(add).toBeDisabled();

  // The right amount: all checked, and Add turns on
  await page.getByRole("button", { name: "£900,000" }).click();
  await expect(page.locator("main")).toContainText("All checked");
  await expect(add).toBeEnabled();
  await add.click();

  // Holdings shows the new value
  await expect(page).toHaveURL(/\/holdings$/);
  await expect(message(page)).toContainText("Private funds is now £32.10m");
  const funds = page.locator("main [role=row]").filter({ hasText: "Private funds" });
  await expect(funds).toContainText("£32.10m");
  await expect(funds).toContainText("was £31.50m");
  await expect(funds).toContainText("Verified");
  await expect(page.locator("main .figure").first()).toHaveText("£145.80m");

  // The choices survive a refresh
  await page.reload();
  await expect(funds).toContainText("£32.10m");

  // Opening the check again says it is already added; the review list follows
  await page.goto("/add/check");
  await expect(page.locator("main")).toContainText("This statement is already added");
  await page.goto("/review");
  await expect(subtitle(page)).toHaveText("2 things, the biggest effect on net worth first");

  // Restart demo resets everything
  await familyMenu(page, "Restart demo");
  await expect(page).toHaveURL(/\/$/);
  await expect(netWorth(page)).toHaveText("£137.00m");
  await expect(subtitle(page)).toHaveText("Everything the family owns, 3 things need review");
});

test("Undo after adding the statement puts Private funds back", async ({ page }) => {
  await page.goto("/");
  await familyMenu(page, "Restart demo");
  await page.goto("/add");
  await visible(page, "button", "Use the sample statement").click();
  await visible(page, "link", /Check the figures/).click({ timeout: 6_000 });
  await page.getByRole("button", { name: "£900,000" }).click();
  await visible(page, "button", "Add to holdings").click();
  await expect(page).toHaveURL(/\/holdings$/);
  await message(page).getByRole("button", { name: "Undo" }).click();
  const funds = page.locator("main [role=row]").filter({ hasText: "Private funds" });
  await expect(funds).toContainText("£31.50m");
  await expect(funds).not.toContainText("was");
  await expect(funds).toContainText("Estimated");
});

test("Search opens the command menu, which finds a holding and goes to a card", async ({ page }) => {
  await page.goto("/");
  const menu = page.locator("dialog[aria-label=Search]");
  // The search control: the sidebar field on desktop, the search button on phone.
  await visible(page, "button", /^Search/).click();
  await expect(menu).toBeVisible();
  await expect(menu).toContainText("Choose a value for Harbour House");
  await page.getByRole("combobox").fill("quay");
  await expect(menu.getByRole("option", { selected: true })).toContainText("Quay Street£4.80m");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/holdings$/);
  await expect(page.getByRole("searchbox")).toHaveValue("Quay Street");

  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("loans");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/#loans$/);
  await expect(page.locator("#loans h2")).toBeInViewport();
  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});
