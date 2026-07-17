# Storefront mock data

## Overview

Bộ dữ liệu mock thuần nông nghiệp cho storefront B2C Viet Agri.
Dữ liệu chỉ phục vụ frontend demo, không mô phỏng backend và không chứa URL điều hướng thật.

## Source of truth

`mockdata/storefront/*.json` là nguồn dữ liệu DUY NHẤT. Tất cả file trong `src/components/features/home-page/data/storefront-mock.generated.ts` được sinh tự động từ các file JSON này và **KHÔNG ĐƯỢC SỬA TAY**.

## Data flow

```text
mockdata/storefront/*.json (canonical; agriculture-only)
  -> scripts/generate-storefront-mocks.mjs (validate schema + quan hệ)
  -> storefront-mock.generated.ts (DO NOT EDIT MANUALLY)
  -> storefront-data.ts (selectors)
  -> components (category-sidebar, hot-items, showcases, etc.)
```

## Commands

```bash
# Generate fixture từ JSON nguồn
pnpm mock:storefront:generate

# Kiểm tra fixture đã đồng bộ với JSON nguồn
pnpm mock:storefront:check
```

## Files

### Taxonomy (12 categories / 36 genres)

| File              | Description                                                                                                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `categories.json` | 12 danh mục nông nghiệp: Hạt giống & cây giống, Lúa gạo & ngũ cốc, Rau củ quả, Cà phê/Trà/Ca cao, Gia vị & thảo mộc, Hạt & cây công nghiệp, Chăn nuôi, Thủy sản, Phân bón & dinh dưỡng, Bảo vệ thực vật, Máy móc & tưới tiêu, Nông sản chế biến |
| `genres.json`     | 36 thể loại (3 active genres/category), mỗi record có `categoryId`                                                                                                                                                                              |

### Catalog

| File            | Description                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `products.json` | Sản phẩm nông nghiệp với giá VND, tồn kho, seller, rating. Mỗi active genre có tối thiểu 4 active product riêng |
| `sellers.json`  | 6 nhà cung cấp nông nghiệp (HTX giống, nông sản, cà phê/gia vị, chế biến, chăn nuôi/thủy sản, máy nông nghiệp)  |
| `banners.json`  | 3 banner chiến dịch nông nghiệp                                                                                 |

### Configuration

| File                 | Description                                                                                                                                                                        |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home-sections.json` | Cấu hình tất cả section: rails (selectedForYou, recommendedProducts, recommendationRail), heroBenefits, showcases (3), sourcingSolutions (4), navigation (mobile + hot categories) |

### Demo assets

| File                   | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `demo-image-pool.json` | 24 URL ảnh legacy từ mockdata cũ, giữ nguyên để demo |

## Conventions

- ID dùng chuỗi ổn định, có prefix: `cat-`, `genre-`, `seller-`, `prod-`.
- Giá lưu bằng số nguyên VND, không lưu chuỗi đã format.
- `href` luôn là `#` trong giai đoạn mock.
- Nội dung hiển thị hỗ trợ `vi`, `en`, `ja`.
- Section trang chủ tham chiếu `productIds`; không dùng category hoặc genre như sản phẩm giả.
- URL ảnh được giữ nguyên từ mockdata cũ để demo - ảnh có thể không khớp ngữ nghĩa nông nghiệp (cố ý).

## Validation rules (enforced by generator)

- **Cardinality**: 12 categories, 36 genres, 6 sellers, 3 banners
- **Genre coverage**: Mỗi active genre có tối thiểu 4 active product
- **Taxonomy**: Mỗi category có đúng 3 active genres
- **Referential integrity**: Tất cả product tham chiếu category/genre/seller hợp lệ
- **Inventory**: `available = quantity - reserved`
- **Sections**: Tất cả productIds và genreIds trong home-sections tồn tại
- **Duplicate IDs**: Không có ID trùng trong cùng một collection
- **Global uniqueness**: `id`, `sku`, `slug` unique toàn catalog
- **Per-genre uniqueness**: normalized localized title và primary image URL không trùng trong cùng genre
- **No lặp (no repetition)**: Mỗi genre trả về tập product ID unique, title và ảnh không trùng trong cùng genre
