-- Kích hoạt extension pg_trgm cho Full-Text / Fuzzy search tiếng Việt & trigram trên PostgreSQL
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Tạo GIN Trigram index trên tên sản phẩm để tăng tốc truy vấn LIKE/ILIKE %search%
CREATE INDEX IF NOT EXISTS "products_name_trgm_idx" ON "products" USING gin ("name" gin_trgm_ops);

-- CreateIndex cho lọc sản phẩm theo độ phổ biến (bán chạy) và khoảng giá
CREATE INDEX "products_isActive_soldCount_idx" ON "products"("isActive", "soldCount" DESC);
CREATE INDEX "products_isActive_price_idx" ON "products"("isActive", "price");
