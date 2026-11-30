import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  SITE_NAME,
  SITE_ALTERNATE_NAMES,
  SITE_WORDMARK,
  SITE_LOCALE,
  SITE_ICON_PATH,
  SITE_TITLE_TEMPLATE,
  formatPageTitle,
} from "./site";

function flattenEntries(
  obj: Record<string, unknown>,
  prefix = ""
): Array<[string, unknown]> {
  return Object.entries(obj).flatMap(([key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return flattenEntries(value as Record<string, unknown>, nextKey);
    }
    return [[nextKey, value] as [string, unknown]];
  });
}

function readLocale(name: "kr" | "fr" | "en"): Record<string, unknown> {
  const filePath = path.join(process.cwd(), "src", "messages", `${name}.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

test("site constants match official Bayondy Akademi branding", () => {
  assert.equal(SITE_NAME, "Bayondy Akademi");
  assert.deepEqual(SITE_ALTERNATE_NAMES, []);
  assert.equal(SITE_WORDMARK, "Bayondy Akademi");
  assert.equal(SITE_LOCALE, "ht_HT");
  assert.equal(SITE_ICON_PATH, "/icons/icon-192.png");
  assert.equal(SITE_TITLE_TEMPLATE, "%s | Bayondy Akademi");
  assert.equal(formatPageTitle("FAQ"), "FAQ | Bayondy Akademi");
});

test("kr, fr, and en translation dictionaries share identical non-empty keys", () => {
  const krEntries = flattenEntries(readLocale("kr"));
  const frEntries = flattenEntries(readLocale("fr"));
  const enEntries = flattenEntries(readLocale("en"));

  const kr = krEntries.map(([k]) => k).sort();
  const fr = frEntries.map(([k]) => k).sort();
  const en = enEntries.map(([k]) => k).sort();

  assert.deepEqual(fr, kr);
  assert.deepEqual(en, kr);

  for (const [locale, entries] of [
    ["kr", krEntries],
    ["fr", frEntries],
    ["en", enEntries],
  ] as const) {
    for (const [key, val] of entries) {
      assert.equal(
        typeof val,
        "string",
        `${locale} translation key ${key} must be a string`
      );
      assert.ok(
        typeof val === "string" && val.trim().length > 0,
        `${locale} translation key ${key} must not be empty`
      );
    }
  }
});

test("SEO metadata strings meet length and naming requirements in all locales", () => {
  for (const locale of ["kr", "fr", "en"] as const) {
    const dict = readLocale(locale) as {
      accueil: { titre: string };
      seo: { nom: string; titreAccueil: string; description: string; llmsResume: string };
    };

    assert.equal(dict.accueil.titre, "Bayondy Akademi");
    assert.equal(dict.seo.nom, "Bayondy Akademi");
    assert.ok(
      dict.seo.description.length >= 120 && dict.seo.description.length <= 160,
      `${locale} seo.description length (${dict.seo.description.length}) must be between 120 and 160`
    );
    assert.ok(
      dict.seo.titreAccueil.includes("Bayondy Akademi"),
      `${locale} seo.titreAccueil must contain Bayondy Akademi`
    );
  }

  const kr = readLocale("kr") as { seo: { titreAccueil: string } };
  assert.equal(
    kr.seo.titreAccueil,
    "Bayondy Akademi | Fòmasyon videyo an kreyòl ayisyen"
  );
});

test("robots.ts does not block publicly linked auth/noindex pages and omits Host directive", async () => {
  const { default: robots } = await import("../app/robots");
  const config = robots();
  const rule = Array.isArray(config.rules) ? config.rules[0] : config.rules;
  const disallow = Array.isArray(rule.disallow)
    ? rule.disallow
    : rule.disallow
      ? [rule.disallow]
      : [];

  for (const blocked of [
    "/inscription",
    "/ht/inscription",
    "/connexion",
    "/ht/connexion",
    "/mot-de-passe-oublie",
    "/ht/mot-de-passe-oublie",
    "/merci",
    "/ht/merci",
  ]) {
    assert.ok(!disallow.includes(blocked), `robots.ts must not disallow ${blocked}`);
  }

  for (const priv of ["/admin", "/api/", "/mes-formations", "/catalogue", "/profil"]) {
    assert.ok(disallow.includes(priv), `robots.ts should disallow ${priv}`);
  }

  assert.equal(config.host, undefined);
});

