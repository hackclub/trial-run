type HcAddress = {
    line_1?: string | null;
    line_2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
    primary?: boolean;
};

const clean = (v: unknown, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

export function personalFields(identity: Record<string, unknown>) {
    const out: {
        birthday?: string | null;
        phone?: string | null;
        addressLine1?: string | null;
        addressLine2?: string | null;
        city?: string | null;
        state?: string | null;
        country?: string | null;
        zip?: string | null;
    } = {};

    const rawBirthday =
        "birthday" in identity ? identity.birthday : "birthdate" in identity ? identity.birthdate : undefined;
    if (rawBirthday !== undefined) {
        out.birthday =
            typeof rawBirthday === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawBirthday) ? rawBirthday : null;
    }
    if ("phone_number" in identity) out.phone = clean(identity.phone_number, 30);

    if (Array.isArray(identity.addresses)) {
        const list = identity.addresses as HcAddress[];
        const a = list.find((x) => x.primary) ?? list[0];
        out.addressLine1 = clean(a?.line_1);
        out.addressLine2 = clean(a?.line_2);
        out.city = clean(a?.city, 80);
        out.state = clean(a?.state, 80);
        out.country = clean(a?.country, 80);
        out.zip = clean(a?.postal_code, 20);
    }
    return out;
}