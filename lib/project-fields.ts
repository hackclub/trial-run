export type FieldErrors = Partial<
    Record<"name" | "description" | "repoUrl" | "demoUrl" | "hackatime" | "form", string>
>;

export type CleanFields = {
    name: string;
    description: string;
    repoUrl: string;
    demoUrl: string;
};

function cleanUrl(raw: string): { value: string; error?: string } {
    const v = raw.trim();
    if (!v) return { value: "" };
    if (v.length > 300) return { value: "", error: "Keep this link under 300 characters." };
    try {
        const u = new URL(v);
        if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
        return { value: u.toString() };
    } catch {
        return { value: "", error: "Enter a full link starting with http:// or https://" };
    }
}

export function validateFields(formData: FormData): { ok: true; data: CleanFields } | { ok: false; errors: FieldErrors } {
    const errors: FieldErrors = {};
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();

    if (!name) errors.name = "give your project a name.";
    else if (name.length > 200) errors.name = "keep the name under 200ss characters.";

    if (!description) errors.description = "Describe what you built and its main technical features";
    else if (description.length > 600) errors.description = "Keep the description under 600 characters.";

    const repo = cleanUrl(String(formData.get("repoUrl") ?? ""));
    if (repo.error) errors.repoUrl = repo.error;
    const demo = cleanUrl(String(formData.get("demoUrl") ?? ""));
    if (demo.error) errors.demoUrl = demo.error;

    if (Object.keys(errors).length > 0) return { ok: false, errors };
    return { ok: true, data: { name, description, repoUrl: repo.value, demoUrl: demo.value } };
}