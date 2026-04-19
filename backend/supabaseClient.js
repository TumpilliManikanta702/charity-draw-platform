import { createClient } from "@supabase/supabase-js"; 
 
const supabaseUrl = "https://hdtxtpxpmqfrxpxwsgqu.supabase.co"; 
const supabaseKey = "sb_publishable_kub2SCyzg7wh38qavNyViQ_3I8xiGZE"; // paste copied key 
 
const supabase = createClient(supabaseUrl, supabaseKey); 
 
export default supabase;
