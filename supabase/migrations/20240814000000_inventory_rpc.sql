-- Create an RPC to safely decrement inventory after an order
CREATE OR REPLACE FUNCTION decrement_inventory(p_order_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  item RECORD;
BEGIN
  -- Loop through each item in the order
  FOR item IN 
    SELECT product_variant_id, quantity 
    FROM order_items 
    WHERE order_id = p_order_id AND product_variant_id IS NOT NULL
  LOOP
    -- Update the stock quantity for the variant
    UPDATE product_variants
    SET stock_quantity = GREATEST(stock_quantity - item.quantity, 0)
    WHERE id = item.product_variant_id;
  END LOOP;
END;
$$;
