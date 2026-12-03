import { HttpError } from "../lib/errors.js";

export function parse(schema, data, location)
{
    const result = schema.safeParse(data ?? {});

    if (result.success) return result.data;
    throw new HttpError(
        422,
        result.error.issues.map((issue) => ({
            loc: [location, ...issue.path.map(String)],
            msg: issue.message,
            type: issue.code,
        })),
    );
}
