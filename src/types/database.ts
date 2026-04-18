export type Profile = {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  birth_date: string | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  status: string;
  role: "client" | string;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  client_id: string;
  checkup_id: string | null;
  title: string;
  category: string;
  description: string | null;
  file_url: string | null;
  file_path: string | null;
  signed_url?: string | null;
  signed_download_url?: string | null;
  file_type: string | null;
  document_date: string | null;
  created_at: string;
};

export type Checkup = {
  id: string;
  client_id: string;
  title: string;
  status: string;
  description: string | null;
  event_date: string | null;
  created_at: string;
  updated_at: string;
};

export type BloodPressureTimeSlot = "morning" | "evening";

export type BloodPressureReading = {
  id: string;
  user_id: string;
  reading_date: string;
  time_slot: BloodPressureTimeSlot;
  systolic: number;
  diastolic: number;
  pulse: number | null;
  created_at: string;
  updated_at: string;
};

export type CycleEntry = {
  id: string;
  user_id: string;
  start_date: string;
  created_at: string;
  updated_at: string;
};
