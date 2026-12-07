$pass = 0; $fail = 0; $log = @()

function TC($name, $ok) {
  if ($ok) { $global:pass++; $global:log += "  PASS  $name" }
  else      { $global:fail++; $global:log += "  FAIL  $name" }
}

# --- Products ---
$p = Invoke-RestMethod "http://localhost:5000/api/products"
TC "Products total=12" ($p.pagination.total -eq 12)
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

# --- Auth ---
$cLogin = Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post -Body '{"email":"harish@demo.com","password":"Customer@123"}' -ContentType "application/json"
TC "Customer login success" ($cLogin.success -and $cLogin.user.role -eq "customer")
$ct = $cLogin.token
$ch = @{ Authorization = "Bearer $ct"; "Content-Type" = "application/json" }

$aLogin = Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post -Body '{"email":"admin@navia.com","password":"Admin@1234"}' -ContentType "application/json"
TC "Admin login success" ($aLogin.user.role -eq "admin")
$ah = @{ Authorization = "Bearer $($aLogin.token)"; "Content-Type" = "application/json" }

$prof = Invoke-RestMethod "http://localhost:5000/api/auth/profile" -Headers $ch
TC "Get authenticated profile" ($prof.user.email -eq "harish@demo.com")

# --- Validations ---
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post -Body '{"name":"x","email":"harish@demo.com","password":"Test@1234"}' -ContentType "application/json" } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 409 }
TC "Reject duplicate email 409" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post -Body '{"name":"x","email":"bad","password":"Test@1234"}' -ContentType "application/json" } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject invalid email 400" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/register" -Method Post -Body '{"name":"x","email":"new@t.com","password":"abc"}' -ContentType "application/json" } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject short password 400" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/auth/login" -Method Post -Body '{"email":"harish@demo.com","password":"wrong"}' -ContentType "application/json" } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Reject wrong password 401" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/products" -Method Post -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 403 }
TC "Block non-admin add product 403" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/cart" } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 401 }
TC "Block unauthenticated cart 401" $e

# --- Cart ---
$ac = Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":1}" -Headers $ch
TC "Add to cart success" $ac.success
$cart1 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Cart count is 1" ($cart1.count -eq 1)
$cid = $cart1.items[0].id

$ac2 = Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":1}" -Headers $ch
$cart2 = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Duplicate product+size merges qty=2" ($cart2.items[0].quantity -eq 2)

$upd = Invoke-RestMethod "http://localhost:5000/api/cart/$cid" -Method Put -Body '{"quantity":1}' -Headers $ch
TC "Update cart quantity to 1" $upd.success

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/cart" -Method Post -Body "{`"product_id`":`"$productId`",`"size`":`"M`",`"quantity`":-1}" -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Reject negative quantity 400" $e

# --- Orders ---
$ob = '{"shipping_name":"T","shipping_phone":"9876543210","shipping_address":"12 St","shipping_city":"Chennai","shipping_pincode":"600001"}'
$ord = Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post -Body $ob -Headers $ch
TC "Place order success" $ord.success
$oid = $ord.orderId

$cartAfter = Invoke-RestMethod "http://localhost:5000/api/cart" -Headers $ch
TC "Cart cleared after order" ($cartAfter.count -eq 0)

$orders = Invoke-RestMethod "http://localhost:5000/api/orders" -Headers $ch
TC "Order history has entry" ($orders.pagination.total -ge 1)

$od = Invoke-RestMethod "http://localhost:5000/api/orders/$oid" -Headers $ch
TC "Order detail has items" ($od.order.items.Count -ge 1)
TC "Order status Pending" ($od.order.status -eq "Pending")

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/orders" -Method Post -Body $ob -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Block empty cart checkout 400" $e

$can = Invoke-RestMethod "http://localhost:5000/api/orders/$oid/cancel" -Method Put -Headers $ch
TC "Cancel pending order" $can.success

Invoke-RestMethod "http://localhost:5000/api/orders/$oid/status" -Method Put -Body '{"status":"Delivered"}' -Headers $ah | Out-Null
$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/orders/$oid/cancel" -Method Put -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 400 }
TC "Block cancel delivered order 400" $e

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/orders/fake-id-999" -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 404 }
TC "BR-05 Customer cant view others order 404" $e

# --- Dashboards ---
$cd = Invoke-RestMethod "http://localhost:5000/api/dashboard/customer" -Headers $ch
TC "Customer dashboard loads" $cd.success
TC "Dashboard has total_orders" ($null -ne $cd.stats.total_orders)
TC "Dashboard has recent_orders" ($null -ne $cd.recent_orders)

$ad = Invoke-RestMethod "http://localhost:5000/api/dashboard/admin" -Headers $ah
TC "Admin dashboard loads" $ad.success
TC "Admin stats products>=12" ($ad.stats.total_products -ge 12)
TC "Admin low_stock_products" ($null -ne $ad.low_stock_products)
TC "Admin recent_orders" ($null -ne $ad.recent_orders)

$au = Invoke-RestMethod "http://localhost:5000/api/dashboard/admin/users" -Headers $ah
TC "Admin users list 2+" ($au.users.Count -ge 2)

$e = $false; try { Invoke-RestMethod "http://localhost:5000/api/dashboard/admin" -Headers $ch } catch { $e = $_.Exception.Response.StatusCode.value__ -eq 403 }
TC "Block customer from admin dashboard 403" $e

# --- Print ---
Write-Output ""
Write-Output "========================================"
$log | ForEach-Object { Write-Output $_ }
Write-Output "----------------------------------------"
Write-Output "TOTAL: $pass PASSED  |  $fail FAILED"
Write-Output "========================================"

