-- =========================================================
-- LuxeStay Sample Room Seed Data (MySQL 8)
-- Note: The Spring Boot DataInitializer also seeds these
-- rooms automatically if the rooms table is empty, and
-- initializes the first admin account safely via env vars.
-- =========================================================

USE luxestay_db;

INSERT IGNORE INTO rooms
  (room_number, name, category, description, facilities, capacity, size_sq_ft, bed_type, price_per_night, image_url, available, featured)
VALUES
  ('101', 'Classic Solo Retreat', 'SINGLE',
   'A tranquil, smartly designed single room featuring warm oak millwork, acoustic comfort, crisp linens, and a dedicated desk tailored for solo business or leisure travelers.',
   'High-Speed Wi-Fi,Single Plush Bed,Work Desk,Rain Shower,Smart TV,Air Conditioning,Tea & Coffee Bar',
   1, 260, '1 Queen Solo Bed', 4200.00, '/images/room-garden-twin.jpg', TRUE, FALSE),

  ('102', 'Courtyard Single Room', 'SINGLE',
   'Sunlit ground-floor sanctuary overlooking landscaped greenery with peaceful interiors, natural limestone finishes, and curated everyday luxuries.',
   'High-Speed Wi-Fi,Garden View,Rain Shower,Smart TV,Air Conditioning,In-Room Safe,24/7 Room Service',
   1, 290, '1 Single Luxe Bed', 4800.00, '/images/room-deluxe-king.jpg', TRUE, FALSE),

  ('201', 'Garden Courtyard Twin', 'DOUBLE',
   'Airy double-occupancy room with twin ivory beds and sliding doors opening onto a serene private garden patio, ideal for companions seeking calm botanical surroundings.',
   'Garden Patio Access,High-Speed Wi-Fi,Rain Shower,Smart 50" TV,Tea & Coffee Bar,Air Conditioning,In-Room Safe',
   2, 430, '2 Twin Beds', 6900.00, '/images/room-garden-twin.jpg', TRUE, FALSE),

  ('202', 'Harbor Double Room', 'DOUBLE',
   'Refined double room dressed in navy velvet accents and warm brass fixtures, offering plush bedding, ample wardrobe space, and tranquil evening lighting.',
   'High-Speed Wi-Fi,City Skyline View,King Pillow-Top Bed,Rain Shower,Smart 55" TV,Mini Bar,Air Conditioning',
   2, 460, '1 King Bed', 7600.00, '/images/room-executive.jpg', TRUE, TRUE),

  ('301', 'Deluxe King Sanctuary', 'DELUXE',
   'Spacious deluxe accommodation with fluted walnut paneling, crisp ivory bedding, marble rain shower, espresso station, and sunlit city vistas.',
   'High-Speed Wi-Fi,King Pillow-Top Bed,Smart 55" TV,Rain Shower,Mini Bar & Espresso,Air Conditioning,In-Room Safe,24/7 Room Service',
   3, 520, '1 King Bed + Sofa', 9800.00, '/images/room-deluxe-king.jpg', TRUE, TRUE),

  ('302', 'Executive Deluxe Room', 'DELUXE',
   'Tailored for discerning guests with espresso millwork, a stone executive desk, lounge armchair, breakfast privilege, and sweeping boulevard dusk views.',
   'Executive Work Desk,Club Lounge Access,High-Speed Wi-Fi,Breakfast Included,Rain Shower,Smart 55" TV,Express Laundry',
   3, 590, '1 King Bed', 11500.00, '/images/room-executive.jpg', TRUE, FALSE),

  ('401', 'Oceanview Terrace Suite', 'SUITE',
   'Signature coastal suite with floor-to-ceiling sliding glass doors opening onto a travertine balcony overlooking calm turquoise waters, paired with a soaking tub and living lounge.',
   'Private Sea Balcony,Soaking Bathtub,High-Speed Wi-Fi,Breakfast Included,Smart 65" TV,Mini Bar & Espresso,Complimentary Spa Access',
   4, 720, '1 King Bed + Daybed', 15800.00, '/images/room-ocean-suite.jpg', TRUE, TRUE),

  ('402', 'Grand Family Suite', 'SUITE',
   'Expansive two-queen residence with tall arched windows, serene stone palette, dedicated family lounge, and dual-vanity marble bathroom crafted for effortless group stays.',
   'Two Queen Beds,Separate Living Area,Dual Vanity Bath,Breakfast Included,High-Speed Wi-Fi,Smart 65" TV,Poolside Access',
   4, 860, '2 Queen Beds', 18200.00, '/images/room-family-suite.jpg', TRUE, FALSE),

  ('501', 'Royal Penthouse Suite', 'SUITE',
   'Our flagship double-height suite crowned with a sculptural marble fireplace, private dining salon, panoramic twilight skyline walls, and attentive butler service.',
   'Private Butler Service,Airport Transfer,Panoramic Terrace,Dining Lounge,Soaking Bathtub,Complimentary Spa Access,Breakfast Included',
   4, 1450, '1 King + 1 Queen Suite', 32000.00, '/images/room-penthouse.jpg', TRUE, FALSE);
