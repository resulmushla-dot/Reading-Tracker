import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cwwrdioqrcmdvcqqbcmz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN3d3JkaW9xcmNtZHZjcXFiY216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxNTE0ODMsImV4cCI6MjA4MTcyNzQ4M30.BqN_FOWpYdRcY4fb8sfmqLAQ5opvCsrLih47ljL1mv8'; 

export const supabase = createClient(supabaseUrl, supabaseAnonKey);