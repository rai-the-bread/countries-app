const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  const { cca3 } = req.query;

  // GET — return current view count
  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("country_views")
      .select("view_count")
      .eq("cca3", cca3)
      .single();

    if (error && error.code !== "PGRST116") {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ view_count: data?.view_count || 0 });
  }

  // POST — increment view count
  if (req.method === "POST") {
    const { data, error } = await supabase.rpc("increment_view_count", {
      p_cca3: cca3,
    });

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ view_count: data });
  }

  res.status(405).json({ error: "Method not allowed" });
};
