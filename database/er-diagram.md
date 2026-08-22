# Sufyan Store — Database ER Diagram

Source of truth is `apps/api/prisma/schema.prisma`. This is a simplified view of the core entities.

```mermaid
erDiagram
    USER ||--o{ ADDRESS : has
    USER ||--o| CART : owns
    USER ||--o| WISHLIST : owns
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ REFRESH_TOKEN : has

    CATEGORY ||--o{ PRODUCT : contains
    CATEGORY ||--o{ CATEGORY : parent_of
    BRAND ||--o{ PRODUCT : supplies

    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o| INVENTORY : tracked_by
    PRODUCT ||--o{ REVIEW : receives
    INVENTORY ||--o{ INVENTORY_MOVEMENT : logs

    CART ||--o{ CART_ITEM : contains
    CART_ITEM }o--|| PRODUCT : references

    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : paid_by
    ORDER ||--o{ ORDER_TRACKING : tracked_by
    ORDER }o--o| ADDRESS : ships_to

    COUPON ||..o{ ORDER : applied_to
```

## Notes
- Money fields use `Decimal(12,2)`. Enums cover roles, order status, payment method/status, discount type.
- Soft-delete via `deletedAt` on `User` and `Product`.
- Unique constraints: user email/phone, product slug/sku, variant sku, coupon code, `(cartId, productId, variantId)`, `(productId, userId)` for reviews.
