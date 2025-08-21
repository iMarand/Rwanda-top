
export async function GET({ params }) {
    const { date } = params;

    const url = `https://prod-cdn-mev-api.livescore.com/v1/api/app/date/soccer/${date}/1`;
    const res = await fetch(url);
    if (!res.ok) {
        return new Response(JSON.stringify({ error: "Upstream API error" }), {
            status: res.status,
        });
    }

    const data = await res.json();

    return new Response(JSON.stringify(data), {
        headers: { "Content-Type": "application/json" },
    });
}