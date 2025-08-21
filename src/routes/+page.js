
export const ssr = true;

export async function load({ fetch, params }) {
    try {
        const res = await fetch("/api/soccer/20250820");
		const data = await res.json();

        return {
            ok: true,
            data: data,
            message: "Successfully Fetched Data"
        }
    } catch(err) {
        return {
            ok: false,
            error: err,
            message: "Error occurred"
        }
    } finally {
        console.log("Fetch Ended")
    }
}