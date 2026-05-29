const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// ── Saved Countries ──────────────────────────────────────────────────────────

// GET /api/saved-countries — return all saved countries
app.get("/api/saved-countries", async (req, res) => {
  const { data, error } = await supabase
    .from("saved_countries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/saved-countries — save a country from the detail page
app.post("/api/saved-countries", async (req, res) => {
  const { name, capital, population, region, flag_url, cca3 } = req.body;

  const { data, error } = await supabase
    .from("saved_countries")
    .insert([{ name, capital, population, region, flag_url, cca3 }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// DELETE /api/saved-countries/:id — remove a saved country
app.delete("/api/saved-countries/:id", async (req, res) => {
  const { error } = await supabase
    .from("saved_countries")
    .delete()
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

// ── Country Views ────────────────────────────────────────────────────────────

// GET /api/countries/:cca3/views — get view count for a country
app.get("/api/countries/:cca3/views", async (req, res) => {
  const { data, error } = await supabase
    .from("country_views")
    .select("view_count")
    .eq("cca3", req.params.cca3)
    .single();

  if (error && error.code !== "PGRST116") {
    return res.status(500).json({ error: error.message });
  }

  res.json({ view_count: data?.view_count || 0 });
});

// POST /api/countries/:cca3/views — increment view count using a DB function
app.post("/api/countries/:cca3/views", async (req, res) => {
  const { data, error } = await supabase.rpc("increment_view_count", {
    p_cca3: req.params.cca3,
  });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ view_count: data });
});

// ── Profile ──────────────────────────────────────────────────────────────────

// GET /api/profile — return the single profile row
app.get("/api/profile", async (req, res) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", 1)
    .single();

  // PGRST116 = no rows found, which is fine on first load
  if (error && error.code !== "PGRST116") {
    return res.status(500).json({ error: error.message });
  }

  res.json(data || {});
});

// POST /api/profile — upsert the single profile row
app.post("/api/profile", async (req, res) => {
  const { full_name, email, country, bio } = req.body;

  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: 1, full_name, email, country, bio, updated_at: new Date() })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = app;
