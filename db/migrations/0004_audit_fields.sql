-- Optional audit fields and a saved spam flag. Possible spam is kept for review and is not emailed.

ALTER TABLE inquiries ADD COLUMN phone text;
ALTER TABLE inquiries ADD COLUMN interest text;
ALTER TABLE inquiries ADD COLUMN referral text;
ALTER TABLE inquiries ADD COLUMN possible_spam boolean NOT NULL DEFAULT false;
