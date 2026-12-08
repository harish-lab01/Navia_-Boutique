$pass = 0; $fail = 0; $log = @()

function TC($name, $ok) {
  if ($ok) { $global:pass++; $global:log += "  PASS  $name" }
  else      { $global:fail++; $global:log += "  FAIL  $name" }
}

# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------
$p = Invoke-RestMethod "http://localhost:5000/api/products"
TC "Products total >= 12" ($p.pagination.total -ge 12)
$productId = $p.products[0].id
$r2 = Invoke-WebRequest "http://localhost:5000/api/products?limit=1" -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json
TC "Sizes returned as array" ($r2.products[0].sizes -is [array])
$ps = Invoke-RestMethod "http://localhost:5000/api/products?search=blazer"
TC "Search blazer returns results" ($ps.products.Count -ge 1)
$pc = Invoke-RestMethod "http://localhost:5000/api/products?category=Women"
TC "Category Women filter works" ($pc.products.Count -ge 1)
$pd = Invoke-RestMethod "http://localhost:5000/api/products/$productId"
TC "Product detail works" ($pd.product.id -eq $productId)
$pcat = Invoke-RestMethod "http://localhost:5000/api/products/categories"
TC "Categories endpoint returns 3+" ($pcat.categories.Count -ge 3)

# ---------------------------------------------------------------------------
# Auth -- seeded accounts
# ---------------------------------------------------------------------------
$cLogin = Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post `
  -Body '{"email":"harish@demo.com","password":"Customer@123"}' -ContentType "application/json"
TC "Customer login success" ($cLogin.success -and $cLogin.user.role -eq "customer")
$ct = $cLogin.token
$ch = @{ Authorization = "Bearer $ct"; "Content-Type" = "application/json" }

$aLogin = Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post `
  -Body '{"email":"admin@navia.com","password":"Admin@1234"}' -ContentType "application/json"
TC "Admin login success" ($aLogin.user.role -eq "admin")
$ah = @{ Authorization = "Bearer $($aLogin.token)"; "Content-Type" = "application/json" }

$prof = Invoke-RestMethod "http://localhost:5000/api/auth/profile" -Headers $ch
TC "Get authenticated profile" ($prof.user.email -eq "harish@demo.com")

# ---------------------------------------------------------------------------
# F01: Valid registration (second user -- self-cleaning on next seed)
# ---------------------------------------------------------------------------
$f01Email = "qa.f01.$(Get-Random)@test.com"
$f01Body = "{`"name`":`"QA User F01`",`"email`":`"$f01Email`",`"password`":`"QaPass@123`"}"
$f01Reg = Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body $f01Body -ContentType "application/json"
TC "F01: Valid register returns token and customer role" ($f01Reg.success -and $f01Reg.token -and $f01Reg.user.role -eq "customer")
$f01Token = $f01Reg.token
$f01h = @{ Authorization = "Bearer $f01Token"; "Content-Type" = "application/json" }

# ---------------------------------------------------------------------------
# F02: Email stored lowercase
# ---------------------------------------------------------------------------
$f02Rand = Get-Random
$f02Email = "QA.F02.UPPER$f02Rand@Test.COM"
$f02Body = "{`"name`":`"QA F02`",`"email`":`"$f02Email`",`"password`":`"QaPass@123`"}"
$f02Reg = Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body $f02Body -ContentType "application/json"
TC "F02: Email stored lowercase" ($f02Reg.user.email -eq $f02Email.ToLower())
$f02Token = $f02Reg.token
$f02h = @{ Authorization = "Bearer $f02Token"; "Content-Type" = "application/json" }

# ---------------------------------------------------------------------------
# N21: Same email in different capitalisation is rejected with 409
# ---------------------------------------------------------------------------
$e = $false
try {
  $dupBody = "{`"name`":`"dup`",`"email`":`"$($f02Email.ToLower())`",`"password`":`"QaPass@123`"}"
  Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
    -Body $dupBody -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 409 }
TC "N21: Duplicate email different capitalisation 409" $e

# ---------------------------------------------------------------------------
# Existing auth validations
# ---------------------------------------------------------------------------
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body '{"name":"x","email":"harish@demo.com","password":"Test@1234"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 409 }
TC "Reject duplicate email 409" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body '{"name":"x","email":"bad","password":"Test@1234"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject invalid email 400" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body '{"name":"x","email":"new@t.com","password":"abc"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject short password 400" $e

# ---------------------------------------------------------------------------
# N04: Empty name returns 400
# ---------------------------------------------------------------------------
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post `
  -Body '{"name":"","email":"empty.name@test.com","password":"QaPass@123"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N04: Empty name 400" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post `
  -Body '{"email":"harish@demo.com","password":"wrong"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Reject wrong password 401" $e

# ---------------------------------------------------------------------------
# N06: Unknown email returns 401 (does not reveal existence)
# ---------------------------------------------------------------------------
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post `
  -Body '{"email":"nobody.exists.qa@test.com","password":"QaPass@123"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "N06: Unknown email login 401" $e

# ---------------------------------------------------------------------------
# N19: Tampered JWT returns 401
# ---------------------------------------------------------------------------
$e = $false
try {
  $badJwt = "eyJhbGciOiJIUzI1NiJ9.eyJpZCI6ImZha2UifQ.invalidsig"
  Invoke-RestMethod "http://localhost:5000/api/auth/profile" `
    -Headers @{ Authorization = "Bearer $badJwt" }
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "N19: Tampered JWT 401" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 403 }
TC "Block non-admin add product 403" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/cart" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Block unauthenticated cart 401" $e

# ---------------------------------------------------------------------------
# Password reset flow (F06, F07, N20)
# ---------------------------------------------------------------------------
$fp = Invoke-RestMethod "http://localhost:5000/api/auth/forgot-password" -Method Post `
  -Body '{"email":"harish@demo.com"}' -ContentType "application/json"
TC "Forgot password returns token (demo)" ($fp.success -and $fp.resetToken)

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/reset-password" -Method Post `
  -Body '{"token":"deadbeef","password":"NewPass@123"}' -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject invalid reset token 400" $e

$rpBody = "{`"token`":`"$($fp.resetToken)`",`"password`":`"Customer@123`"}"
$rp = Invoke-RestMethod "http://localhost:5000/api/auth/reset-password" -Method Post `
  -Body $rpBody -ContentType "application/json"
TC "Reset with valid token works" $rp.success

$rpBody2 = "{`"token`":`"$($fp.resetToken)`",`"password`":`"OtherPass@123`"}"
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/reset-password" -Method Post `
  -Body $rpBody2 -ContentType "application/json" `
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reset token is single-use" $e

$reLogin = Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post `
  -Body '{"email":"harish@demo.com","password":"Customer@123"}' -ContentType "application/json"
TC "Login works after reset (same password)" $reLogin.success

# ---------------------------------------------------------------------------
# Out-of-stock and stock tests (N09, N10, E01, E08, E09)
# ---------------------------------------------------------------------------
$prod1Body = '{"name":"QA Test Item One","price":10.00,"category":"Accessories","sizes":"OS","stock":1,"description":"QA"}'
$prod1 = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $prod1Body -ContentType "application/json"
TC "Admin create 1-stock product" $prod1.success
$p1id = $prod1.product.id

$prod0Body = '{"name":"QA Test Item Zero","price":10.00,"category":"Accessories","sizes":"OS","stock":0,"description":"QA"}'
$prod0 = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $prod0Body -ContentType "application/json"
TC "Admin create 0-stock product" $prod0.success
$p0id = $prod0.product.id

# N10: out-of-stock product to cart
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$p0id`",`"size`":`"OS`",`"quantity`":1}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N10: Reject add out-of-stock to cart 400" $e

# N09: quantity over stock (qty=99 on stock=1 item)
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$p1id`",`"size`":`"OS`",`"quantity`":99}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N09: Quantity over stock 400" $e

# E01: buy last unit, then re-add fails
$buyBody = '{"shipping_name":"T","shipping_phone":"9876543210","shipping_address":"12 St","shipping_city":"Chennai","shipping_pincode":"600001"}'
Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$p1id`",`"size`":`"OS`",`"quantity`":1}" -ContentType "application/json" | Out-Null
$ordLast = Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post `
  -Body $buyBody -ContentType "application/json" -Headers $ch
TC "E01: Buy last unit succeeds" $ordLast.success
$ordLastId = $ordLast.orderId

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$p1id`",`"size`":`"OS`",`"quantity`":1}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "E01: BR-02 stock 0 blocks re-purchase 400" $e

# E08: update cart qty above stock
# Add a seeded item (plenty of stock), then try to update qty to 99999
Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":1}" -ContentType "application/json" | Out-Null
$cartForE08 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
$cidE08 = $cartForE08.items[0].id
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart/$cidE08" -Method Put `
  -Headers $ch -Body '{"quantity":99999}' -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "E08: Cart update above stock 400" $e
Invoke-RestMethod "http://localhost:5000/api/cart/$cidE08" -Method Delete -Headers $ch | Out-Null

# E09: cancel restores stock
Invoke-RestMethod "http://localhost:5000/api/orders/$ordLastId/cancel" -Method Put -Headers $ch | Out-Null
$restored = Invoke-RestMethod "http://localhost:5000/api/products/$p1id"
TC "E09: Cancel restores stock to 1" ($restored.product.stock -eq 1)
Invoke-RestMethod "http://localhost:5000/api/products/$p1id" -Method Delete -Headers $ah | Out-Null
Invoke-RestMethod "http://localhost:5000/api/products/$p0id" -Method Delete -Headers $ah | Out-Null

# ---------------------------------------------------------------------------
# E07: Product deactivated while in cart is flagged at checkout
# ---------------------------------------------------------------------------
$e07Body = '{"name":"QA E07 Deactivate","price":10.00,"category":"Accessories","sizes":"OS","stock":5,"description":"QA"}'
$prodE07 = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $e07Body -ContentType "application/json"
$e07id = $prodE07.product.id
Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$e07id`",`"size`":`"OS`",`"quantity`":1}" -ContentType "application/json" | Out-Null
Invoke-RestMethod "http://localhost:5000/api/products/$e07id" -Method Delete -Headers $ah | Out-Null
$e = $false
try {
  Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post -Headers $ch `
    -Body $buyBody -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "E07: Deactivated cart product blocked at checkout 400" $e
Invoke-RestMethod "http://localhost:5000/api/cart" -Method Delete -Headers $ch | Out-Null

# ---------------------------------------------------------------------------
# Cart
# ---------------------------------------------------------------------------
$addBody = "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":1}"
$ac = Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body $addBody -ContentType "application/json"
TC "Add to cart success" $ac.success
$cart1 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Cart count is 1" ($cart1.count -eq 1)
$cid = $cart1.items[0].id

Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body $addBody -ContentType "application/json" | Out-Null
$cart2 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Duplicate product+size merges qty=2" ($cart2.items[0].quantity -eq 2)

$upd = Invoke-RestMethod "http://localhost:5000/api/cart/$cid" -Method Put `
  -Headers $ch -Body '{"quantity":1}' -ContentType "application/json"
TC "Update cart quantity to 1" $upd.success

# N07: qty=0 to cart returns 400
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":0}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N07: qty=0 to cart 400" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":-1}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject negative quantity 400" $e

# E04: same product, different sizes = 2 separate cart rows
Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$productId`",`"size`":`"L`",`"quantity`":1}" -ContentType "application/json" | Out-Null
$cartE04 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
$e04Items = $cartE04.items | Where-Object { $_.product_id -eq $productId }
TC "E04: Same product different sizes = 2 rows" ($e04Items.Count -eq 2)
$e04Lid = ($e04Items | Where-Object { $_.size -eq "L" }).id
Invoke-RestMethod "http://localhost:5000/api/cart/$e04Lid" -Method Delete -Headers $ch | Out-Null

# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------
$ob = '{"shipping_name":"T","shipping_phone":"9876543210","shipping_address":"12 St","shipping_city":"Chennai","shipping_pincode":"600001"}'
$ord = Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post `
  -Body $ob -ContentType "application/json" -Headers $ch
TC "Place order success" $ord.success
$oid = $ord.orderId

$cartAfter = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Cart cleared after order" ($cartAfter.count -eq 0)

$orders = Invoke-RestMethod "http://localhost:5000/api/orders" -Headers $ch
TC "Order history has entry" ($orders.pagination.total -ge 1)

$od = Invoke-RestMethod "http://localhost:5000/api/orders/$oid" -Headers $ch
TC "Order detail has items" ($od.order.items.Count -ge 1)
TC "Order status Pending" ($od.order.status -eq "Pending")

# N12: missing shipping field returns 400
$e = $false
try {
  $badShip = '{"shipping_name":"T","shipping_phone":"9876543210","shipping_address":"12 St","shipping_city":"Chennai"}'
  Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post `
    -Body $badShip -ContentType "application/json" -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N12: Missing shipping field 400" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post `
  -Body $ob -ContentType "application/json" -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Block empty cart checkout 400" $e

# N14: Real ownership test -- f01 user cannot see harish's order
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/orders/$oid" -Headers $f01h
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "N14: Real ownership -- second user gets 404 on first user's order" $e

$can = Invoke-RestMethod "http://localhost:5000/api/orders/$oid/cancel" -Method Put -Headers $ch
TC "Cancel pending order" $can.success

# F23: Admin status update -- verify the DB reflects the change
$f23Body = '{"status":"Delivered"}'
Invoke-RestMethod "http://localhost:5000/api/orders/$oid/status" -Method Put `
  -Headers $ah -Body $f23Body -ContentType "application/json" | Out-Null
$odAfter = Invoke-RestMethod "http://localhost:5000/api/orders/$oid" -Headers $ah
TC "F23: Admin status update confirmed in DB" ($odAfter.order.status -eq "Delivered")

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/orders/$oid/cancel" -Method Put -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Block cancel delivered order 400" $e

# E12: Admin cannot change a Delivered order status
$e = $false
try {
  $e12Body = '{"status":"Shipped"}'
  Invoke-RestMethod "http://localhost:5000/api/orders/$oid/status" -Method Put `
    -Headers $ah -Body $e12Body -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "E12: Admin cannot change Delivered order status 400" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/orders/fake-id-999" -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "BR-05 Customer cant view others order 404" $e

# ---------------------------------------------------------------------------
# Admin product mutation tests
# ---------------------------------------------------------------------------
# F22: Admin edits product -- verify update is reflected in GET
$f22CreateBody = '{"name":"QA F22 Edit Test","price":50.00,"category":"Accessories","sizes":"OS","stock":10,"description":"QA"}'
$prodF22 = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $f22CreateBody -ContentType "application/json"
$f22id = $prodF22.product.id
$f22EditBody = '{"price":99.00,"stock":20}'
Invoke-RestMethod "http://localhost:5000/api/products/$f22id" -Method Put `
  -Headers $ah -Body $f22EditBody -ContentType "application/json" | Out-Null
$f22after = Invoke-RestMethod "http://localhost:5000/api/products/$f22id"
TC "F22: Admin edit product reflected in GET" ($f22after.product.stock -eq 20 -and [math]::Round($f22after.product.price,2) -eq 99.00)
Invoke-RestMethod "http://localhost:5000/api/products/$f22id" -Method Delete -Headers $ah | Out-Null

# N15: Negative price returns 400
$e = $false
try {
  $n15Body = '{"name":"QA N15","price":-10,"category":"Accessories","sizes":"OS","stock":1,"description":"QA"}'
  Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
    -Headers $ah -Body $n15Body -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N15: Negative price 400" $e

# N16: Negative stock returns 400
$e = $false
try {
  $n16Body = '{"name":"QA N16","price":10,"category":"Accessories","sizes":"OS","stock":-5,"description":"QA"}'
  Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
    -Headers $ah -Body $n16Body -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "N16: Negative stock 400" $e

# ---------------------------------------------------------------------------
# Dashboards
# ---------------------------------------------------------------------------
$cd = Invoke-RestMethod "http://localhost:5000/api/dashboard/customer" -Headers $ch
TC "Customer dashboard loads" $cd.success
TC "Dashboard has total_orders" ($null -ne $cd.stats.total_orders)
TC "Dashboard has recent_orders" ($null -ne $cd.recent_orders)

$ad = Invoke-RestMethod "http://localhost:5000/api/dashboard/admin" -Headers $ah
TC "Admin dashboard loads" $ad.success
TC "Admin stats products>=12" ($ad.stats.total_products -ge 12)
TC "Admin low_stock_products" ($null -ne $ad.low_stock_products)
TC "Admin recent_orders" ($null -ne $ad.recent_orders)

# F25: At least one product with stock<=5 is actually in low_stock_products list
$lowIds = $ad.low_stock_products | Select-Object -ExpandProperty id
$allProds = (Invoke-RestMethod "http://localhost:5000/api/products?limit=100").products
$lowStockProds = $allProds | Where-Object { $_.stock -le 5 }
$f25ok = $lowStockProds.Count -gt 0
if ($f25ok) {
  $firstLowId = $lowStockProds[0].id
  $f25ok = $lowIds -contains $firstLowId
}
TC "F25: Low-stock product appears in dashboard low_stock_products list" $f25ok

$au = Invoke-RestMethod "http://localhost:5000/api/dashboard/admin/users" -Headers $ah
TC "Admin users list 2+" ($au.users.Count -ge 2)

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/dashboard/admin" -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 403 }
TC "Block customer from admin dashboard 403" $e

# ---------------------------------------------------------------------------
# Wishlist (Bonus Feature)
# ---------------------------------------------------------------------------
$wEmpty = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $ch
TC "Wishlist empty on fresh account" ($wEmpty.count -eq 0)

$wAddBody = "{`"product_id`":`"$productId`"}"
$wAdd = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post `
  -Headers $ch -Body $wAddBody -ContentType "application/json"
TC "Add product to wishlist" $wAdd.success

$w1 = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $ch
TC "Wishlist count=1 after add" ($w1.count -eq 1)
TC "Wishlist item has product data" ($null -ne $w1.items[0].name -and $w1.items[0].price -gt 0)
TC "Wishlist item has product_id" ($w1.items[0].product_id -eq $productId)
TC "Wishlist item sizes is array" ($w1.items[0].sizes -is [array])

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post -Headers $ch `
  -Body $wAddBody -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 409 }
TC "Duplicate wishlist add rejected 409" $e

$wProduct2 = (Invoke-RestMethod "http://localhost:5000/api/products").products[1].id
$wAdd2Body = "{`"product_id`":`"$wProduct2`"}"
Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post `
  -Headers $ch -Body $wAdd2Body -ContentType "application/json" | Out-Null
$w2 = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $ch
TC "Wishlist count=2 after second add" ($w2.count -eq 2)
TC "Wishlist ordered most-recent first" ($w2.items[0].product_id -eq $wProduct2)

$wRem = Invoke-RestMethod "http://localhost:5000/api/wishlist/$productId" -Method Delete -Headers $ch
TC "Remove from wishlist success" $wRem.success
$w3 = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $ch
TC "Wishlist count=1 after remove" ($w3.count -eq 1)

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist/$productId" -Method Delete -Headers $ch
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "Remove non-existent from wishlist 404" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Unauthenticated wishlist GET 401" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post `
  -Body $wAddBody -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Unauthenticated wishlist POST 401" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post -Headers $ch `
  -Body '{"product_id":"bad-id"}' -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "Invalid product_id wishlist 404" $e

$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post -Headers $ch `
  -Body '{}' -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Missing product_id wishlist 400" $e

# BR-13: second user (f01) has empty wishlist -- does not contain harish's items
$f01Wishlist = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $f01h
TC "BR-13: Second user wishlist isolated (does not see first user items)" ($f01Wishlist.count -eq 0)

Invoke-RestMethod "http://localhost:5000/api/wishlist/$wProduct2" -Method Delete -Headers $ch | Out-Null

# W19: POST with inactive product must return 404
$wInactBody = '{"name":"QA Inactive WL Test","price":5.00,"category":"Accessories","sizes":"OS","stock":10,"description":"QA"}'
$wInactiveProd = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $wInactBody -ContentType "application/json"
$wInactiveId = $wInactiveProd.product.id
Invoke-RestMethod "http://localhost:5000/api/products/$wInactiveId" -Method Delete -Headers $ah | Out-Null
$e = $false
try { Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$wInactiveId`"}" -ContentType "application/json"
} catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "W19: Inactive product wishlist add rejected 404" $e

# W20-API: Product deactivated while already in wishlist -- GET returns is_active=false
$wActBody = '{"name":"QA Active WL Test","price":5.00,"category":"Accessories","sizes":"OS","stock":10,"description":"QA"}'
$wActiveProd = Invoke-RestMethod "http://localhost:5000/api/products" -Method Post `
  -Headers $ah -Body $wActBody -ContentType "application/json"
$wActiveId = $wActiveProd.product.id
Invoke-RestMethod "http://localhost:5000/api/wishlist" -Method Post -Headers $ch `
  -Body "{`"product_id`":`"$wActiveId`"}" -ContentType "application/json" | Out-Null
Invoke-RestMethod "http://localhost:5000/api/products/$wActiveId" -Method Delete -Headers $ah | Out-Null
$wDeactivated = Invoke-RestMethod "http://localhost:5000/api/wishlist" -Headers $ch
$deactivatedItem = $wDeactivated.items | Where-Object { $_.product_id -eq $wActiveId }
TC "W20-API: Deactivated product in wishlist GET returns is_active=false" `
  ($null -ne $deactivatedItem -and $deactivatedItem.is_active -eq $false)
Invoke-RestMethod "http://localhost:5000/api/wishlist/$wActiveId" -Method Delete -Headers $ch | Out-Null

# ---------------------------------------------------------------------------
# Print results
# ---------------------------------------------------------------------------
Write-Output ""
Write-Output "========================================"
$log | ForEach-Object { Write-Output $_ }
Write-Output "----------------------------------------"
Write-Output "TOTAL: $pass PASSED  |  $fail FAILED"
Write-Output "========================================"
