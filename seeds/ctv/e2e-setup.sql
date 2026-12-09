INSERT INTO agencia (id, nombre, codigo_de_grupo) VALUES
    ('b0000000-0000-4000-8000-000000000001', 'Turismo Sur','12345678');


INSERT INTO cuenta (id, email, hash_clave) VALUES
    ('c0000000-0000-4000-8000-000000000001', 'admin1@ctv.com', '$2b$10$SdBOFaqi6QfxJDH6.ZyaBOUQGe7y.wJplEmTusDDRNufax5rr/e4K');
INSERT INTO usuario_administrador (id, nombre, cuenta_id) VALUES
    ('d0000000-0000-4000-8000-000000000001', 'admin uno', 'c0000000-0000-4000-8000-000000000001');


INSERT INTO hotel (id, nombre, direccion, ciudad, pais, imagen) VALUES
    ('d0000000-0000-4000-8000-000000000003', 'Hotel Madrid Centro','Gran Vía 45','Madrid', 'España','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa');


INSERT INTO paquete (id, nombre, precio, origen, destino, vuelo_ida_id, vuelo_vuelta_id, agencia_id, hotel_id) VALUES
    ('e0000000-0000-4000-8000-000000000003', 'Escapada Cultural a Madrid',2200, 'Buenos Aires', 'Madrid',00912, 00913, 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000003')