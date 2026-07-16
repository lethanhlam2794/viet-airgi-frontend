# Storefront mock data

## Overview

Bộ dữ liệu mock chuẩn hóa cho storefront B2C. Dữ liệu chỉ phục vụ frontend, không mô phỏng backend và không chứa URL điều hướng thật.

## Relationships

```text
categories.json
  └── genres.json (categoryId)
        └── products.json (categoryId + genreId + sellerId)
              └── sellers.json (sellerId)

home-sections.json
  └── productIds + genreIds
```

## Files

- `categories.json`: Danh mục cấp cao nhất.
- `genres.json`: Thể loại con, mỗi record bắt buộc có `categoryId`.
- `sellers.json`: Người bán dùng cho thẻ sản phẩm và trang chi tiết.
- `products.json`: Sản phẩm B2C với giá, tồn kho, người bán, đánh giá và trạng thái.
- `home-sections.json`: Cấu hình dữ liệu cho các section trang chủ như “Dành riêng cho bạn” và “Sản phẩm đề xuất”.
- `banners.json`: Nội dung và ảnh cho carousel banner trang chủ.

## Conventions

- ID dùng chuỗi ổn định, có prefix: `cat-`, `genre-`, `seller-`, `prod-`.
- Giá lưu bằng số nguyên VND, không lưu chuỗi đã format.
- `href` luôn là `#` trong giai đoạn mock.
- Nội dung hiển thị hỗ trợ `vi`, `en`, `ja`.
- Section trang chủ tham chiếu `productIds`; không dùng category hoặc genre như một sản phẩm giả.
