import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = 'https://zefwffslllxyqiufajfn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InplZndmZnNsbGx4eXFpdWZhamZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NDY5MTcsImV4cCI6MjA3NDUyMjkxN30.1tR3sgndJLNr16Qy1T1lE65IitpM4uLxxH50LDPn468';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);