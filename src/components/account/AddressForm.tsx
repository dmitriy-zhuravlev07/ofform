"use client";

import { Combobox } from "@/components/ui/Combobox";
import { Field } from "@/components/ui/Field";
import { COUNTRIES, countryOf } from "@/data/countries";
import type { Address } from "@/lib/account";
import { phoneError, required } from "@/lib/validate";
import styles from "./AddressForm.module.css";

export type AddressValues = Omit<Address, "id">;
export type AddressErrors = Partial<Record<keyof AddressValues, string>>;

/** What a field may look like in this country */
const EXAMPLES: Record<string, { line1: string; city: string; region: string; zip: string; phone: string }> = {
  any: { line1: "Street and house number", city: "City", region: "Region", zip: "Post code", phone: "With the country code" },
  US: { line1: "18 Cutler Street", city: "Portland", region: "OR", zip: "97209", phone: "+1 555 010 2030" },
  CA: { line1: "240 Queen Street W", city: "Toronto", region: "ON", zip: "M5V 1Z4", phone: "+1 555 010 2030" },
  AU: { line1: "12 Smith Street", city: "Melbourne", region: "VIC", zip: "3066", phone: "+61 2 5550 1020" },
  GB: { line1: "5 Redchurch Street", city: "London", region: "", zip: "E2 7DJ", phone: "+44 20 7946 0123" },
  DE: { line1: "Torstraße 24", city: "Berlin", region: "", zip: "10119", phone: "+49 30 5550 102" },
  UA: { line1: "14 Yaroslaviv Val", city: "Kyiv", region: "", zip: "01054", phone: "+380 44 555 0102" },
};

export const EMPTY_ADDRESS: AddressValues = { first: "", last: "", line1: "", line2: "", city: "", region: "", zip: "", country: "US", phone: "" };

export function checkAddress(v: AddressValues): AddressErrors {
  const c = countryOf(v.country);
  return {
    first: required(v.first, "your first name"),
    last: required(v.last, "your last name"),
    line1: required(v.line1, "the street and the house number"),
    city: required(v.city, "the city"),
    region: c.region ? required(v.region, `the ${c.region.toLowerCase()}`) : "",
    zip: c.zip === false ? "" : c.code === "US" && v.zip && !/^\d{5}(-\d{4})?$/.test(v.zip.trim()) ? "A US ZIP code is five digits, like 97209." : required(v.zip, c.code === "US" ? "the ZIP code" : "the post code"),
    phone: phoneError(v.phone),
  };
}

const ORDER: (keyof AddressValues)[] = ["first", "last", "line1", "city", "region", "zip", "phone"];
export const firstWrong = (e: AddressErrors) => ORDER.find((k) => e[k]);

/** Controlled: the page keeps the values and the errors */
export function AddressFields({ v, errors, onChange, onErrors }: { v: AddressValues; errors: AddressErrors; onChange: (v: AddressValues) => void; onErrors: (e: AddressErrors) => void }) {
  const c = countryOf(v.country);
  const ex = EXAMPLES[c.code] ?? EXAMPLES.any;
  const bind = (k: keyof AddressValues) => ({
    name: k,
    value: v[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      const next = { ...v, [k]: e.target.value };
      onChange(next);
      if (errors[k]) onErrors({ ...errors, [k]: checkAddress(next)[k] });
    },
    onBlur: () => v[k] && onErrors({ ...errors, [k]: checkAddress(v)[k] }),
  });

  return (
    <div className={styles.grid} data-region={c.region ? "" : undefined} data-zip={c.zip === false ? undefined : ""}>
      <div className={styles.first}>
        <Field label="First name" autoComplete="given-name" placeholder="Alex" {...bind("first")} />
      </div>
      <div className={styles.last}>
        <Field label="Last name" autoComplete="family-name" placeholder="Rivera" {...bind("last")} />
      </div>
      <div className={styles.country}>
        <Combobox
          label="Country"
          value={v.country}
          options={COUNTRIES.map((x) => ({ value: x.code, label: x.name }))}
          onChange={(country) => {
            // a state typed for one country means nothing in another
            onChange({ ...v, country, region: country === v.country ? v.region : "" });
            onErrors({ ...errors, region: "", zip: "" });
          }}
        />
      </div>
      <div className={styles.line1}>
        <Field label="Address" autoComplete="address-line1" placeholder={ex.line1} {...bind("line1")} />
      </div>
      <div className={styles.line2}>
        <Field label="Flat, floor" optional autoComplete="address-line2" placeholder="Flat 4, floor 2" {...bind("line2")} />
      </div>
      <div className={styles.city}>
        <Field label="City" autoComplete="address-level2" placeholder={ex.city} {...bind("city")} />
      </div>
      {c.region && (
        <div className={styles.region}>
          <Field label={c.region} autoComplete="address-level1" placeholder={ex.region || c.region} {...bind("region")} />
        </div>
      )}
      {c.zip !== false && (
        <div className={styles.zip}>
          <Field label={c.code === "US" ? "ZIP code" : "Post code"} autoComplete="postal-code" placeholder={ex.zip} {...bind("zip")} />
        </div>
      )}
      <div className={styles.phone}>
        <Field label="Phone" type="tel" autoComplete="tel" placeholder={ex.phone} {...bind("phone")} />
      </div>
    </div>
  );
}
