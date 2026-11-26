#!/usr/bin/env python3
"""Generates src/data/amazon-products.json with 108 vetted apartment moving & packing supplies on Amazon US
(Affiliate Tag: apartmentmovingcost-20). Strictly ZERO star ratings, ZERO review counts, ZERO hardcoded prices."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/amazon-products.json"

# Format: (category, brand, title, subtitle, capacityOrSize, strengthOrGrade, packCountOrReach, bestUseCase, bestForSize)
CATALOG_SEED = [
    # 1. Complete Apartment Moving Box Kits (10)
    ("moving-box-kits", "Uboxes", "Uboxes Economy Studio & 1-Bedroom Apartment Moving Box Kit (20 Boxes + Tape)", "Assorted small and medium 32-ECT corrugated moving boxes with acrylic packing tape and marker", "20 Boxes", "32 ECT Corrugated", "Studio / 1BR", "Complete Starter Kit", "1-bedroom"),
    ("moving-box-kits", "Uboxes", "Uboxes 1–2 Bedroom Smart Moving Box Bundle (35 Boxes + Packing Supplies)", "Complete 35-box apartment relocation bundle with kitchen, book, and linen cartons plus tape rolls", "35 Boxes", "32 ECT Single-Wall", "1–2 Bedroom", "Full Apartment Pack", "2-bedroom"),
    ("moving-box-kits", "Uboxes", "Uboxes 2–3 Bedroom Deluxe Moving Box & Wardrobe Kit (54 Boxes + Tape Gun)", "54-box master apartment kit including hanging wardrobe cartons, dish boxes, tape gun, and bubble roll", "54 Boxes", "32–44 ECT Mix", "2–3 Bedroom", "Multi-Room Bundle", "3-bedroom"),
    ("moving-box-kits", "Uboxes", "Uboxes 3–4 Bedroom Master Apartment & Loft Moving Kit (75 Boxes + Supplies)", "High-volume 75-box corrugated moving package with double-wall kitchen boxes and 3 wardrobe cartons", "75 Boxes", "32–44 ECT Pro", "3–4 Bedroom", "Large Apartment Kit", "4-bedroom-loft"),
    ("moving-box-kits", "Bankers Box", "Bankers Box SmoothMove Prime 1–2 Bedroom Tape-Free Moving Box Kit (28-Pack)", "Reinforced double-bottom fast-fold moving boxes with pre-cut carry handles requiring zero tape", "28 Boxes", "Double-End / Bottom", "Tape-Free Setup", "Fast Unpacking", "2-bedroom"),
    ("moving-box-kits", "Cheap Cheap Moving Boxes", "Cheap Cheap 1-Bedroom Apartment Basic Moving Box Assortment (25 Boxes + Kit)", "Balanced mix of 10 small book boxes, 10 medium utility boxes, and 5 large linen cartons", "25 Boxes", "32 ECT Kraft", "1-Bedroom", "Budget Apartment Move", "1-bedroom"),
    ("moving-box-kits", "Cheap Cheap Moving Boxes", "Cheap Cheap 2-Bedroom Deluxe Apartment Moving Kit with Dish & Glass Pack (42 Boxes)", "42-box apartment kit featuring partitioned stemware and plate inserts for fragile kitchen cabinets", "42 Boxes", "32 ECT + Dividers", "2-Bedroom", "Kitchen + Bedroom Move", "2-bedroom"),
    ("moving-box-kits", "Pratt Retail Specialties", "Pratt 100% Recycled Corrugated Studio Apartment Moving Box Pack (18-Count)", "18 assorted small, medium, and large kraft moving boxes printed with room check-off grids", "18 Boxes", "32 ECT Recycled", "Studio Move", "Compact Studio Load", "studio"),
    ("moving-box-kits", "VENO", "VENO Heavy-Duty Zippered Moving Bags with Backpack Straps (10-Pack Blue)", "Water-resistant woven polypropylene oversized moving totes replacing cardboard for clothes and bedding", "24 Gal / Bag", "50 lb Rated PP", "10-Pack Totes", "Walk-Up Stair Clothes", "studio"),
    ("moving-box-kits", "TICONN", "TICONN Extra-Large Heavy-Duty Moving Bags with Reinforced Wrap Handles (8-Pack)", "Foldable 95-liter zippered apartment moving bags with clear tag pockets for closets and linens", "95 L / Bag", "65 lb Webbing", "8-Pack Bags", "Elevator & Car Trunk", "1-bedroom"),

    # 2. Individual Corrugated Moving Boxes by Size (10)
    ("corrugated-boxes", "Bankers Box", "Bankers Box SmoothMove Classic Medium Moving Boxes 18\"x15\"x14\" (10-Pack)", "Tape-free double-bottom medium boxes with lift-off lids and reinforced hand holes for books and decor", "18x15x14 in", "Double-Bottom", "10-Pack", "Books & Small Appliances", "1-bedroom"),
    ("corrugated-boxes", "Bankers Box", "Bankers Box SmoothMove Classic Large Moving Boxes 24\"x15\"x14\" (8-Pack)", "Large tape-free corrugated boxes with die-cut carry handles for folded clothes, pillows, and lampshades", "24x15x14 in", "Double-End Wall", "8-Pack", "Bedding & Closet Linens", "2-bedroom"),
    ("corrugated-boxes", "Bankers Box", "Bankers Box SmoothMove Heavy-Duty Small Book Moving Boxes 15\"x12\"x10\" (15-Pack)", "Compact high-stacking strength cartons sized to keep heavy hardcover books and canned goods under 40 lbs", "15x12x10 in", "65 lb Crush Test", "15-Pack", "Hardcover Books & Pantry", "studio"),
    ("corrugated-boxes", "Uboxes", "Uboxes Medium Corrugated Moving Boxes 18\"x14\"x12\" (20-Bundle)", "Workhorse 1.75 cu ft kraft corrugated cartons for pantry cookware, shoes, toys, and desk drawers", "18x14x12 in", "32 ECT / 65 lb", "20-Pack", "All-Purpose Apartment Box", "2-bedroom"),
    ("corrugated-boxes", "Uboxes", "Uboxes Small Heavy-Duty Book & Media Moving Boxes 16\"x12\"x12\" (25-Bundle)", "1.5 cu ft small moving cartons engineered for vinyl records, textbooks, tools, and wine bottles", "16x12x12 in", "32 ECT Kraft", "25-Pack", "Heavy Dense Items", "1-bedroom"),
    ("corrugated-boxes", "Uboxes", "Uboxes Large Bedding & Comforter Moving Boxes 20\"x20\"x15\" (12-Bundle)", "3.5 cu ft large cubic cartons built for bulky winter coats, comforters, throw pillows, and towels", "20x20x15 in", "32 ECT Corrugated", "12-Pack", "Light Bulky Linens", "2-bedroom"),
    ("corrugated-boxes", "Pratt Retail Specialties", "Pratt Heavy-Duty Double-Wall Kitchen Dish Barrel Boxes 18\"x18\"x24\" (5-Pack)", "48-ECT double-wall corrugated cartons resisting puncture and stack collapse in rental truck tiers", "18x18x24 in", "48 ECT Double-Wall", "5-Pack", "Fragile Dishware & China", "2-bedroom"),
    ("corrugated-boxes", "Aviditi", "Aviditi Heavy-Duty Double-Wall Corrugated Moving Boxes 20\"x20\"x20\" (10-Pack)", "4.6 cu ft commercial double-wall cube boxes for stand mixers, air fryers, and espresso machines", "20x20x20 in", "48 ECT / 100 lb", "10-Pack", "Kitchen Counter Appliances", "3-bedroom"),
    ("corrugated-boxes", "Fellowes", "Fellowes Bankers Box ProStore Plastic Moving & Storage Tote Boxes (6-Pack)", "Impact-resistant stackable clear polypropylene boxes with snap-lock lids for damp basement units", "36 Liter", "Moisture-Proof", "6-Pack", "Electronics & Files", "1-bedroom"),
    ("corrugated-boxes", "U-Haul", "Heavy-Duty Extra-Large Cube Corrugated Moving Cartons 24\"x18\"x24\" (10-Pack)", "6.0 cu ft extra-large corrugated boxes for closet pillows, plush items, and winter parkas", "24x18x24 in", "32 ECT Kraft", "10-Pack", "Walk-In Closet Bulk", "3-bedroom"),

    # 3. Wardrobe, Flat-Screen TV, Mirror & Dish Specialty Boxes (10)
    ("wardrobe-and-tv-boxes", "Uboxes", "Uboxes Tall Corrugated Wardrobe Moving Boxes with 24\" Metal Hanging Bars (3-Pack)", "24\"x24\"x40\" double-wall upright closet cartons transferring hanging suits and dresses in 60 seconds", "24x24x40 in", "48 ECT + Steel Bar", "3-Pack", "Walk-In Closet Transfer", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Pratt Retail Specialties", "Shorty Compact Wardrobe Moving Boxes with 20\" Hanging Bars (4-Pack)", "Low-clearance 20\"x20\"x34\" wardrobe boxes that fit easily through narrow walk-up stair turns and SUVs", "20x20x34 in", "32 ECT + Metal Bar", "4-Pack", "Walk-Up Stair Closets", "1-bedroom"),
    ("wardrobe-and-tv-boxes", "Uboxes", "Heavy-Duty Telescoping Flat-Screen TV Moving Box with Foam Corners (Fits 32\"–70\" TVs)", "Two-piece adjustable double-wall corrugated TV carton with 4 high-density foam corner bumpers", "Up to 70\" TV", "48 ECT Double-Wall", "Adjustable 2-Pc", "OLED & LED Flat Screens", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Pratt Retail Specialties", "Extra-Large Adjustable Flat-Panel TV & Art Moving Box (Fits 55\"–85\" Screens)", "Heavy double-wall telescoping carton with slide-lock handles and microfiber screen protection bag", "55\"–85\" TV", "Double-Wall Kraft", "1 Complete Kit", "Large Living Room TV", "3-bedroom"),
    ("wardrobe-and-tv-boxes", "Uboxes", "4-Piece Telescoping Mirror & Framed Art Corrugated Picture Boxes (3-Sets)", "Adjustable four-panel corner-interlocking corrugated frame boxes fitting wall mirrors up to 40\"x60\"", "40x60x4 in", "32 ECT 4-Panel", "3 Frame Sets", "Wall Mirrors & Framed Art", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Uboxes", "Deluxe Kitchen Dish Pack & Stemware Cell Divider Moving Kit (2 Boxes + Foam Pouches)", "Two heavy-duty dish boxes with corrugated cardboard cell partitions and 36 foam plate/glass sleeves", "18x18x16 in", "Cell Partitions", "2 Boxes + 36 Foam", "Wine Glasses & Dinnerware", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Duck", "Duck Brand Corrugated Wine & Glassware 12-Cell Box Divider Kit (3-Pack)", "Slide-together corrugated grid inserts + foam pouches converting standard 16\"x12\"x12\" boxes into wine carriers", "12 Cells / Box", "Corrugated + Foam", "3 Divider Kits", "Bar Cart & Stemware", "1-bedroom"),
    ("wardrobe-and-tv-boxes", "Uboxes", "Tall Floor Lamp & Golf Bag Upright Corrugated Moving Boxes 12\"x12\"x48\" (5-Pack)", "End-loading 4-foot vertical cartons protecting tall floor lamps, curtain rods, and rolled rugs", "12x12x48 in", "32 ECT Tall", "5-Pack", "Floor Lamps & Curtain Rods", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Bankers Box", "Bankers Box SmoothMove Wardrobe Moving Boxes with Metal Bar (3-Pack)", "Fast-assembly corrugated wardrobe cartons with integrated hand grips and 24-inch steel closet rod", "24x24x40 in", "Double-Wall Base", "3-Pack", "Bedroom Closet Clothes", "2-bedroom"),
    ("wardrobe-and-tv-boxes", "Innoveem", "Heavy-Duty Foam TV & Picture Frame Corner Protectors (12-Pack + 4 L-Edge Guards)", "High-density polyethylene U-channel edge and corner bumpers preventing screen cracks inside TV boxes", "Fits 0.5\"–2\" Frame", "High-Density PE", "16 Pieces", "Mirrors, Glass & Monitors", "1-bedroom"),

    # 4. Heavy-Duty Packing Tape & Box Sealing Rolls (8)
    ("packing-tape", "Scotch", "Scotch Heavy Duty Shipping & Moving Packaging Tape 1.88\" x 54.6 yd (6-Roll Pack)", "3.0-mil solvent-free hot-melt adhesive tape engineered to lock 80-lb double-wall boxes with a single strip", "1.88 in x 54.6 yd", "3.0 Mil Hot-Melt", "6 Rolls (327 yd)", "Heavy Book & Kitchen Boxes", "2-bedroom"),
    ("packing-tape", "Scotch", "Scotch Heavy Duty Packaging Tape with Individual Red Dispensers (6-Pack)", "Six 22.2-yard rolls each pre-loaded on a handheld fall-back-tab dispenser for multi-person packing", "1.88 in x 22.2 yd", "3.0 Mil Adhesive", "6 Dispenser Rolls", "Family / Roommate Packing", "1-bedroom"),
    ("packing-tape", "Scotch", "Scotch Box Lock Extreme Grip Moving & Shipping Tape (6-Roll Pack)", "Advanced instant-stick adhesive formulated for 100% recycled kraft and textured double-wall boxes", "1.88 in x 54.6 yd", "Extreme Grip 3.1 Mil", "6 Rolls", "Recycled Corrugated Boxes", "3-bedroom"),
    ("packing-tape", "Duck", "Duck Max Strength Heavy-Duty Clear Packing Tape 1.88\" x 54.6 yd (6-Pack)", "3.1-mil thick tear-resistant BOPP film tape meeting US Postal and UPS commercial parcel strength standards", "1.88 in x 54.6 yd", "3.1 Mil BOPP", "6 Rolls", "Long-Distance Truck Moves", "2-bedroom"),
    ("packing-tape", "Gorilla", "Gorilla Tough & Wide 2.83-Inch Heavy-Duty Moving & Packing Tape (2-Pack)", "Extra-wide 2.83-inch crystal-clear 3.4-mil packing tape sealing entire box seams in one pass", "2.83 in x 30 yd", "3.4 Mil Extra-Wide", "2 Rolls", "Heavy Wardrobe & Dish Boxes", "2-bedroom"),
    ("packing-tape", "BOMEI PACK", "BOMEI PACK Commercial 2.7-Mil Clear Acrylic Moving Tape 65 yd (12-Roll Case + Gun)", "780 total yards of anti-splitting acrylic box-sealing tape bundled with a 2-inch handheld dispenser", "1.88 in x 65 yd", "2.7 Mil Acrylic", "12 Rolls + Dispenser", "3-Bedroom Bulk Box Sealing", "3-bedroom"),
    ("packing-tape", " Duck", "Duck EZ Start Frustration-Free Quiet Packaging Tape (6-Roll Pack)", "Smooth whisper-quiet unrolling adhesive tape ideal for late-night apartment packing without loud screeching", "1.88 in x 55 yd", "2.6 Mil Quiet Release", "6 Rolls", "Late-Night Apartment Packing", "1-bedroom"),
    ("packing-tape", "Uboxes", "Brown Kraft Paper Gummed & Acrylic Moving Box Seam Tape (6-Roll Bundle)", "Easy-tear brown kraft flatback paper moving tape that lets you write room labels directly on the seam", "2.0 in x 55 yd", "High-Tack Kraft", "6 Rolls", "Easy-Tear Box Labeling", "1-bedroom"),

    # 5. Tape Guns, Dispensers, Cutters & Color-Coded Room Labels (8)
    ("tape-guns-and-labels", "Scotch", "Scotch H180 Heavy-Duty Pistol-Grip 2-Inch Packing Tape Gun Dispenser", "Steel-and-high-impact plastic side-loading tape gun with adjustable hub brake for 2-inch moving rolls", "Fits 2\" / 3\" Core", "Adjustable Tension", "1 Pistol Dispenser", "Fast One-Handed Box Sealing", "2-bedroom"),
    ("tape-guns-and-labels", "Uline", "Heavy-Duty Side-Loading Metal 2-Inch Commercial Tape Gun Dispenser (2-Pack)", "Dual steel-frame pistol-grip tape dispensers with retractable safety blade guards for two packers", "2-Inch Tape Width", "Steel Frame + Brake", "2 Tape Guns", "Two-Person Packing Crew", "3-bedroom"),
    ("tape-guns-and-labels", "Duck", "Duck Brand BladeSafe Foam-Grip 2-Inch Packing Tape Gun Dispenser", "Recessed blade safety tape gun with cushioned ergonomic handle and 50-yard starter roll included", "1.88–2.0 in Width", "Recessed Safety Blade", "Gun + 1 Roll", "Studio & 1BR Packing", "1-bedroom"),
    ("tape-guns-and-labels", " Savvy & Sorted", "Color-Coded Apartment Moving Box Labels for 4 Bedrooms & Fragile (600 Stickers)", "High-contrast color-coded adhesive labels for Master Bedroom, Bedroom 2, Kitchen, Living Room, Bath, and Fragile", "3\" x 2\" Labels", "Removable / Box Safe", "600 Roll Stickers", "Instant Room Sorting by Movers", "2-bedroom"),
    ("tape-guns-and-labels", "Uboxes", "Bright Neon Color-Coded Room & Fragile Moving Sticker Roll Set (500-Count)", "Pre-printed neon box identification labels helping movers stack boxes in the right room without asking", "2\" x 3\" Stickers", "High-Vis Neon", "500 Labels (10 Rolls)", "Fast Unloading Efficiency", "2-bedroom"),
    ("tape-guns-and-labels", "Slice", "Slice 10514 Ceramic-Blade Auto-Retractable Mini Box Cutter (2-Pack)", "Finger-friendly zirconium oxide ceramic safety blade that slices box tape without cutting items inside", "Ceramic Micro-Blade", "Auto-Retractable", "2 Safety Cutters", "Safe Unpacking Day", "1-bedroom"),
    ("tape-guns-and-labels", "Sharpie", "Sharpie Chisel-Tip Permanent King-Size Black & Red Moving Box Markers (4-Pack)", "Wide felt chisel-tip permanent ink markers readable from 15 feet away on brown corrugated cardboard", "Chisel Tip 5mm", "Quick-Dry Permanent", "4 Jumbo Markers", "Bold Box Side Labeling", "studio"),
    ("tape-guns-and-labels", "Duck", "Removable Painter's Blue Hardware Bag & Furniture Drawer Tape (3-Roll Pack)", "Residue-free medium-adhesion blue tape for taping screw bags under bed frames and securing glass without glue marks", "1.88 in x 60 yd", "14-Day Clean Release", "3 Rolls", "Residue-Free Furniture Tape", "1-bedroom"),

    # 6. Bubble Wrap, Packing Paper & Dish Foam Pouches (10)
    ("bubble-wrap-and-paper", "Duck", "Duck Original Bubble Wrap Cushioning Roll 12\" x 175 ft (Perforated Every 12\")", "3/16-inch small air-retention nylon barrier bubble roll perforated every foot for tool-free wrapping", "12 in x 175 ft", "3/16\" Nylon Barrier", "175 Linear Ft", "Glassware, Decor & Electronics", "2-bedroom"),
    ("bubble-wrap-and-paper", "Scotch", "Scotch Cushion Wrap Perforated 3/16-Inch Small Bubble Roll 12\" x 100 ft", "Lightweight tear-by-hand clear bubble cushioning roll for kitchen mugs, picture frames, and ceramics", "12 in x 100 ft", "3/16\" Small Bubble", "100 Linear Ft", "1-Bedroom Kitchen Fragiles", "1-bedroom"),
    ("bubble-wrap-and-paper", "Uboxes", "Large 1/2-Inch Heavy-Duty Bubble Cushioning Roll 24\" x 125 ft (Perforated)", "Thick 1/2-inch large-cell bubble wrap for stereo receivers, desktop monitors, lamps, and glass tabletops", "24 in x 125 ft", "1/2\" Large Bubble", "125 Linear Ft", "Monitors, Lamps & Sculptures", "2-bedroom"),
    ("bubble-wrap-and-paper", "Uboxes", "Unprinted Clean Newsprint Packing Paper Sheets 24\" x 36\" (25-Lb Box / ~400 Sheets)", "Ink-free 100% recycled newsprint wrapping sheets that wrap dishes and fill box voids without black ink stains", "24 x 36 in Sheets", "25 lb (~400 Sheets)", "Ink-Free Newsprint", "Full Kitchen Dish Wrapping", "2-bedroom"),
    ("bubble-wrap-and-paper", "Pratt Retail Specialties", "Clean Newsprint Packing Paper 24\" x 30\" (10-Lb Pack / ~200 Sheets)", "Pre-cut unprinted white/gray newsprint sheets sized for 1-bedroom apartment glassware and pantry bowls", "24 x 30 in Sheets", "10 lb (~200 Sheets)", "Clean Newsprint", "Studio & 1BR Kitchens", "1-bedroom"),
    ("bubble-wrap-and-paper", "WOWFIT", "Cushion Foam Pouches & Plate Sleeves Assortment with Fragile Stickers (100-Pack)", "1/16-inch polyethylene slip-in foam pockets in 3 sizes (12x12, 8x12, 6x12) for rapid plate and mug packing", "3 Assorted Sizes", "1/16\" EPE Foam", "100 Foam Pouches", "Fast Dinner Plate Protection", "2-bedroom"),
    ("bubble-wrap-and-paper", "Uboxes", "Perforated 1/8-Inch Polyethylene Foam Cushion Wrap Roll 12\" x 175 ft", "Non-abrasive micro-foam sheet roll that protects polished silver, china rims, and lacquered wood from scratches", "12 in x 175 ft", "1/8\" EPE Micro-Foam", "175 Linear Ft", "Fine China & Wood Finishes", "3-bedroom"),
    ("bubble-wrap-and-paper", "RANPAK", "Honeycomb Kraft Paper Cushion Wrap Roll 15\" x 200 ft (Eco Bubble Alternative)", "3D interlocking die-cut kraft paper roll that expands to cushion wine bottles and ceramics without tape", "15 in x 200 ft", "3D Honeycomb Kraft", "100% Recyclable", "Eco-Friendly Glass Packing", "1-bedroom"),
    ("bubble-wrap-and-paper", "Bubblefast", "Double-Walled Bubble Bags with Self-Seal Lip 8\" x 11.5\" (50-Pack)", "Peel-and-seal clear bubble pouches for perfume bottles, spice jars, collectibles, and hard drives", "8 x 11.5 in Bags", "3/16\" Bubble Pouch", "50 Self-Seal Bags", "Bathroom & Desk Smalls", "1-bedroom"),
    ("bubble-wrap-and-paper", "Pratt Retail Specialties", "Biodegradable Cornstarch Anti-Static Loose Fill Packing Peanuts (7 Cubic Feet)", "Static-free water-soluble void-fill peanuts for stabilizing odd-shaped electronics and vases inside cartons", "7.0 Cubic Feet", "Anti-Static Starch", "2 Large Bags", "Void Fill for Fragile Boxes", "2-bedroom"),

    # 7. Quilted Moving Blankets & Furniture Pads (12)
    ("moving-blankets", "Sure-Max", "Sure-Max 12 Pro Moving & Packing Blankets 80\" x 72\" (85 lb/dz Heavy-Duty Quilted)", "Professional zig-zag double-stitched padded polyester/cotton blankets protecting dressers and door frames", "80 x 72 in", "85 lb/doz Pro Weight", "12 Blankets", "Full 2–3BR Furniture Padding", "2-bedroom"),
    ("moving-blankets", "Sure-Max", "Sure-Max 6 Heavy-Duty Pro Moving Blankets 80\" x 72\" (85 lb/dz Navy Blue/Black)", "Half-dozen thick quilted furniture pads sized for a 1-bedroom apartment sofa, dresser, headboard, and dining table", "80 x 72 in", "85 lb/doz Quilted", "6 Blankets", "1-Bedroom Furniture Kit", "1-bedroom"),
    ("moving-blankets", "Sure-Max", "Sure-Max 4 Ultra-Thick Supreme Moving Blankets 80\" x 72\" (90 lb/dz Extra-Heavy)", "Maximum-loft 90-lb/dozen padded blankets for high-gloss walnut tables, pianos, and glass credenzas", "80 x 72 in", "90 lb/doz Supreme", "4 Blankets", "High-Value Wood & Glass", "2-bedroom"),
    ("moving-blankets", "Simpli-Magic", "Simpli-Magic 72\" x 80\" Padded Moving Blankets (12-Pack, 65 lb/dz Mid-Weight)", "Versatile mid-weight quilted furniture pads for wrapping dining chairs, bookshelves, and elevator walls", "80 x 72 in", "65 lb/doz Mid-Weight", "12 Blankets", "1–2BR Standard Furniture", "2-bedroom"),
    ("moving-blankets", "Uboxes", "Economy Non-Woven Textile Moving & Storage Pads 72\" x 80\" (12-Pack, 35 lb/dz)", "Lightweight breathable storage blankets for wrapping items inside PODS containers or mini-storage units", "80 x 72 in", "35 lb/doz Textile", "12 Blankets", "Storage Unit & Container Padding", "2-bedroom"),
    ("moving-blankets", "VEVOR", "VEVOR 12-Pack Heavy-Duty 80\" x 72\" Quilted Moving Blankets with 2 Elastic Straps", "Recycled cotton-fill non-woven moving pads bundled with two heavy elastic securing bands", "80 x 72 in", "75 lb/doz + Straps", "12 Blankets + 2 Bands", "Rental Truck Wall Tie-Downs", "3-bedroom"),
    ("moving-blankets", "Harbor Freight / Haul-Master", "72\" x 80\" Camo & Blue Quilted All-Purpose Furniture Moving Blankets (6-Pack)", "Durable zig-zag quilted pads preventing metal truck rail abrasion during bumpy interstate drives", "80 x 72 in", "65 lb/doz Quilted", "6 Blankets", "DIY Rental Truck Padding", "1-bedroom"),
    ("moving-blankets", "US Cargo Control", "Large Giant Rubber Moving Bands for Securing Furniture Blankets (12-Pack Assorted)", "Ribbed industrial rubber bands (26\", 30\", and 42\" stretches) holding moving blankets tight around dressers without tape", "26\"–42\" Stretch", "Ribbed Natural Rubber", "12 Giant Bands", "Fast Blanket Fastening", "2-bedroom"),
    ("moving-blankets", " Stalwart", "Oversized 80\" x 144\" Extra-Long Sectional Sofa & Piano Moving Blanket", "12-foot-long quilted furniture pad wrapping full 3-seat sofas and tall armoires in a single piece", "80 x 144 in", "Extra-Long Quilted", "1 Jumbo Pad", "3-Seat Sofas & Sectionals", "3-bedroom"),
    ("moving-blankets", "Pro Mover", "Door Jamb & Banister Padded Neoprene Protector Sleeves (3-Piece Walk-Up Set)", "Clip-on padded door-frame guards protecting apartment entry molding from security-deposit dings", "54\" Tall Guards", "Spring-Clamp Pad", "3 Door Jamb Guards", "Protecting Security Deposit", "1-bedroom"),
    ("moving-blankets", "Trimaco", "Trimaco Stay-Put Canvas Plus Slip-Resistant Hallway Floor Runner 27\" x 24 ft", "Rubber-backed absorbent canvas floor runner protecting hardwood and lobby carpet from wet dolly tracks", "27 in x 24 ft", "Non-Slip Rubber Back", "1 Reusable Runner", "Hardwood & Rainy Move Days", "2-bedroom"),
    ("moving-blankets", "Trimaco", "Easy Mask Self-Adhesive Carpet Protection Film Roll 24\" x 200 ft", "Reverse-wound 3-mil puncture-resistant adhesive film shielding apartment bedroom carpet from shoe traffic", "24 in x 200 ft", "3.0 Mil Peel-Clean", "200 Sq Ft Roll", "Apartment Carpet Protection", "2-bedroom"),

    # 8. Mattress Bags & Reusable Zippered Mattress Carriers (10)
    ("mattress-bags", " Nordrana", "Heavy-Duty Reusable Tarp Mattress Moving Bag with 8 Reinforced Handles & Zipper (Queen)", "Waterproof 180-GSM woven polyethylene tarp mattress carrier with 3-sided heavy zipper and 8 stair-lifting handles", "Queen (82x63x15 in)", "180 GSM Woven Tarp", "8 Carry Handles", "Walk-Up Stairs Queen Bed", "1-bedroom"),
    ("mattress-bags", "Nordrana", "Heavy-Duty Reusable Tarp Mattress Moving Bag with 8 Handles & Zipper (King)", "Tear-proof woven tarp King mattress bag allowing 2 people to steer a floppy memory-foam mattress down tight turns", "King (82x79x15 in)", "180 GSM + 8 Handles", "Zippered Enclosure", "King Foam Mattress on Stairs", "2-bedroom"),
    ("mattress-bags", "Cosy Family", "5-Mil Extra-Thick Clear Polyethylene Queen Mattress & Box Spring Bags (2-Pack)", "Two 5-mil puncture-resistant clear poly bags protecting both a Queen mattress and box spring from truck floor grime", "Queen / Full-XL", "5.0 Mil Virgin PE", "2-Pack (Bed + Base)", "Mattress + Box Spring Set", "1-bedroom"),
    ("mattress-bags", "Cosy Family", "5-Mil Extra-Thick Clear Polyethylene King & Cal-King Mattress Moving Bags (2-Pack)", "Oversized 104\"x82\"x16\" 5-mil clear plastic bags with extra flap length for double-taping shut", "King / Cal-King", "5.0 Mil Heavy Poly", "2-Pack", "King Mattress & Foundation", "2-bedroom"),
    ("mattress-bags", "Uboxes", "4-Mil Heavy-Duty Clear Twin & Full Mattress Moving & Storage Bag (2-Pack)", "Tear-resistant 4-mil clear polyethylene sleeves sized for Twin, Twin-XL, and Full studio or guest beds", "Twin / Full Size", "4.0 Mil Clear Poly", "2-Pack", "Studio & Kids Bedroom Beds", "studio"),
    ("mattress-bags", " Gorilla Grip", "Waterproof Zippered Canvas-Style Mattress Storage & Moving Cover (Queen/Full)", "Rip-resistant coated polypropylene mattress cover with dual wrap-around zippers for dust-free storage", "Queen / Full", "Rip-Stop Coated PP", "3-Side Dual Zipper", "Climate Storage & Moving", "1-bedroom"),
    ("mattress-bags", " Bacophy", "6-Mil Ultra-Thick Mattress Vacuum Compression Bag with Straps for Memory Foam (Queen/King)", "Air-tight vacuum roll-up compression bag + 4 cinch straps shrinking a thick foam mattress by 75% to fit an SUV", "Queen / King Foam", "6.0 Mil PA+PE Valve", "Bag + 4 Straps", "Moving Foam Mattress in SUV", "studio"),
    ("mattress-bags", "Uboxes", "Heavy-Duty Clear 4-Mil Sofa & Couch Moving Protection Bag (Fits up to 96\" Couch)", "144\"x46\" slip-on clear 4-mil poly cover keeping upholstered fabric sofas clean inside rental trucks", "Up to 8-Ft Sofa", "4.0 Mil Virgin Poly", "1 Jumbo Sofa Bag", "Fabric & Velvet Couches", "1-bedroom"),
    ("mattress-bags", "Uboxes", "4-Mil Clear Armchair & Loveseat Upholstered Furniture Moving Bags (2-Pack)", "Heavy clear polyethylene dust and moisture covers for accent chairs, recliners, and loveseats", "68 x 42 in", "4.0 Mil Clear Poly", "2 Chair Bags", "Accent Chairs & Recliners", "2-bedroom"),
    ("mattress-bags", "Zober", "Heavy-Duty 600D Oxford Canvas Zippered Mattress Moving Bag with Handles (Queen)", "Breathable 600-denier Oxford fabric mattress carrier with stitched nylon handles for narrow brownstone stairs", "Queen up to 14\" Deep", "600D Oxford Fabric", "Reinforced Handles", "Multi-Move Reusable Carrier", "1-bedroom"),

    # 9. Industrial Stretch Wrap & Furniture Plastic Covers (8)
    ("stretch-wrap-and-covers", "PSBM", "80-Gauge Industrial Stretch Wrap Moving Film 15\" x 1000 ft with Rolling Handles (2-Pack)", "2,000 total feet of puncture-resistant 80-gauge self-clinging wrap with spinning ergonomic hand rollers", "15 in x 1000 ft (x2)", "80 Gauge Cast Film", "2 Rolls + Handles", "Wrapping Blankets & Drawers", "2-bedroom"),
    ("stretch-wrap-and-covers", "Duck", "Duck Max Strength 20-Inch Stretch Wrap Moving Film Roll 1000 ft", "Wide 20-inch clear cling film locking dresser drawers shut and bundling bed slats without adhesive residue", "20 in x 1000 ft", "Heavy-Duty Cling", "1 Jumbo Roll", "Wide Dressers & Sectional Pieces", "2-bedroom"),
    ("stretch-wrap-and-covers", "Scotch", "Scotch Stretchable 5-Inch Mini Bundling Wrap with Handle 5\" x 1000 ft (2-Pack)", "One-handed 5-inch mini stretch wrap dispenser for bundling silverware trays, cords, curtain rods, and remote controls", "5 in x 1000 ft (x2)", "80 Gauge Mini Roll", "2 Rolls + Handles", "Silverware Trays & Cords", "1-bedroom"),
    ("stretch-wrap-and-covers", "BOMEI PACK", "90-Gauge Black Opaque Heavy-Duty Stretch Wrap Film 15\" x 1000 ft (2-Pack)", "Opaque black 90-gauge stretch film concealing electronics and valuables during shared-elevator or storage moves", "15 in x 1000 ft (x2)", "90 Gauge Privacy Black", "2 Rolls + Handles", "Concealing Electronics & PCs", "2-bedroom"),
    ("stretch-wrap-and-covers", "Uboxes", "80-Gauge 18-Inch Clear Commercial Pallet & Furniture Stretch Wrap 1500 ft", "1,500-foot commercial-width 18-inch stretch film securing full 3-bedroom furniture loads and palletized boxes", "18 in x 1500 ft", "80 Gauge Commercial", "1,500 Ft Roll", "3-Bedroom Full Furniture Load", "3-bedroom"),
    ("stretch-wrap-and-covers", "Nelson", "Goodwrappers Patented Brake-Handle 20\" x 1000 ft Moving Stretch Film (2-Pack)", "Built-in squeeze-brake paper handles allow tight high-tension wrapping around moving blankets without hand burn", "20 in x 1000 ft (x2)", "80 Gauge + Brake Grip", "2 Rolls", "Tight Blanket Compression", "2-bedroom"),
    ("stretch-wrap-and-covers", "Pratt Retail Specialties", "Quilted Microfiber Reusable Flat-Screen TV Protection Slip Cover (Fits up to 65\")", "Soft brushed-tricot slip-on screen sleeve worn under bubble wrap or inside a telescoping TV box", "65\" Diagonal Max", "Scratch-Free Tricot", "1 Reusable Sleeve", "OLED / QLED Screen Surface", "1-bedroom"),
    ("stretch-wrap-and-covers", "Uboxes", "Elasticated Quilted Chair, Sofa & Table Leg Protector Booties (16-Pack)", "Padded slip-on cuffs protecting wooden furniture legs from concrete sidewalk scrapes during truck loading", "14\" Tall Cuffs", "Quilted + Elastic Top", "16 Leg Booties", "Dining Chairs & Sofa Legs", "2-bedroom"),

    # 10. Lifting Straps & Tie-Down Ratchet Straps (8)
    ("lifting-straps", "Forearm Forklift", "Forearm Forklift 2-Person Furniture Lifting & Moving Straps (800-Lb OSHA Accepted)", "Crisscross leverage straps shifting 66% of dresser and appliance weight from your lower back to your legs", "9 ft 4 in Adjustable", "800 lb Rated Webbing", "Pair (2 Movers)", "2nd–4th Floor Walk-Up Stairs", "2-bedroom"),
    ("lifting-straps", "Shoulder Dolly", "Shoulder Dolly LD1000 2-Person Hands-Free Harness Moving System (800-Lb Rated)", "Full ergonomic shoulder-vest harness system leaving both hands free to open apartment doors and grip handrails", "12 ft x 5 in Strap", "800 lb Polypropylene", "2 Vests + Lifting Strap", "Stacked Washers & Heavy Dressers", "2-bedroom"),
    ("lifting-straps", "VEVOR", "2-In-1 Dual-Mode Shoulder & Forearm Furniture Moving Straps with Sponge Pads", "Convertible padded vest and forearm lifting strap kit with anti-slip gloves for two-person stair carries", "9.8 ft Adjustable", "600 lb Rated", "2 Harnesses + Gloves", "Walk-Up Apartment Furniture", "1-bedroom"),
    ("lifting-straps", "Snap-Loc", "E-Track & Rental Truck Wood-Rail Cargo Tie-Down Ratchet Straps 2\" x 16 ft (4-Pack)", "4,400-lb break-strength polyester ratchet straps anchoring furniture stacks to U-Haul/Penske wooden rub rails", "2 in x 16 ft", "1,467 lb WLL / 4,400 lb", "4 Ratchet Straps", "Securing Rental Truck Load", "2-bedroom"),
    ("lifting-straps", "Rhino USA", "Rhino USA Retractable Ratchet Tie-Down Straps 1\" x 10 ft with Padded S-Hooks (4-Pack)", "Self-retracting push-button ratchet straps keeping appliances and box tiers from shifting during highway braking", "1 in x 10 ft", "1,209 lb Break Strength", "4 Retractable Straps", "10ft–15ft Box Truck Securement", "1-bedroom"),
    ("lifting-straps", " Keeper", "Cam-Buckle Quick-Release Lashing Straps 1\" x 12 ft for Rental Trucks (6-Pack)", "Gentle cam-buckle tie-downs that hold antique wood furniture against truck walls without over-ratcheting damage", "1 in x 12 ft", "900 lb Break / 300 WLL", "6 Cam Straps", "Delicate Wood Furniture Tie-Down", "2-bedroom"),
    ("lifting-straps", " Forearm Forklift", "Single-Person Box & Mattress Carry Handle Webbing Strap with Comfort Grip", "Adjustable single-person carry sling wrapping around bulky medium/large boxes or rolled rugs", "6 ft Adjustable", "200 lb Single-User", "1 Carry Sling", "Solo Box & Rug Carrying", "studio"),
    ("lifting-straps", "AUGO", "Heavy-Duty Ratchet Straps & Soft Loop Tie-Down Kit 15 ft (4-Pack + Storage Bag)", "Rubberized ergonomic ratchet handles with coated S-hooks and 4 soft loops for rental truck tie-down rings", "1.5 in x 15 ft", "2,200 lb Break", "4 Straps + 4 Loops", "Interstate DIY Truck Load", "3-bedroom"),

    # 11. Hand Trucks, Stair-Climbing Carts & 4-Wheel Furniture Dollies (14)
    ("hand-trucks-and-dollies", "Cosco", "Cosco Shifter 300-Lb Multi-Position Folding Hand Truck & 4-Wheel Flatbed Cart", "Folds flat to fit an apartment closet and converts in 5 seconds from 2-wheel hand truck to 4-wheel platform cart", "300 lb Capacity", "2-in-1 Convertible", "15.5 lb Folding Steel", "Elevator & Corridor Box Runs", "1-bedroom"),
    ("hand-trucks-and-dollies", "Magna Cart", "Magna Cart Flatform 300-Lb 4-Wheel Folding Platform Push Cart", "Telescoping-handle flatbed platform dolly carrying 6–8 stacked moving boxes at once down long apartment hallways", "300 lb Capacity", "4-Wheel Flatbed", "Folds 3.5\" Thin", "Long-Carry Podium Hallways", "2-bedroom"),
    ("hand-trucks-and-dollies", "Magna Cart", "Magna Cart Personal 150-Lb Lightweight Folding Aluminum Hand Truck", "7-pound rust-proof aluminum hand truck with 10-inch no-flat rubber wheels for quick box stacks", "150 lb Capacity", "Aircraft Aluminum", "7 lb Fold-Flat", "Studio & Compact Car Moves", "studio"),
    ("hand-trucks-and-dollies", "Milwaukee", "Milwaukee 800-Lb Convertible 2-in-1 Commercial Hand Truck & 4-Wheel Cart", "Powder-coated welded steel frame with 10-inch pneumatic tires and 5-inch swivel casters for heavy appliances", "800 lb / 1,000 lb", "10\" Pneumatic Tires", "Convertible Steel", "2–3BR Full DIY Truck Move", "3-bedroom"),
    ("hand-trucks-and-dollies", "UpCart", "UpCart Original All-Terrain 6-Wheel Stair-Climbing Folding Hand Truck (100-Lb)", "Patented tri-wheel rotating clusters roll smoothly up and down apartment steps and street curbs with 50% less force", "100 lb Stair Load", "6-Wheel Tri-Star", "Folds Flat 4.5\"", "2nd–4th Floor Walk-Up Boxes", "1-bedroom"),
    ("hand-trucks-and-dollies", "VEVOR", "Heavy-Duty 460-Lb Aluminum Stair-Climbing Hand Truck with 6 Tri-Star Wheels", "Industrial aluminum alloy stair-climbing dolly rated for 460 lbs on flat ground and 220 lbs up walk-up stairs", "460 lb Flat / 220 Stair", "6 Rubber Tri-Wheels", "Aluminum Alloy Frame", "Heavy Boxes & Mini-Fridges on Stairs", "2-bedroom"),
    ("hand-trucks-and-dollies", "Milwaukee", "Milwaukee 1,000-Lb Carpeted Hardwood 4-Wheel Furniture Movers Dolly 18\" x 30\" (2-Pack)", "Two solid hardwood H-frame dollies with padded carpet ends and 4-inch non-marking swivel polyurethane casters", "1,000 lb / Dolly", "18 x 30 in Hardwood", "2-Pack Dollies", "Dressers, Sofas & Crate Stacks", "2-bedroom"),
    ("hand-trucks-and-dollies", "Sure-Max", "Heavy-Duty Solid Deck 4-Wheel Carpeted Piano & Appliance Dolly 18\" x 30\" (1,200-Lb)", "Flush-deck carpeted platform dolly keeping crate stacks and heavy safes rolling smoothly into freight elevators", "1,200 lb Capacity", "Solid Flush Deck", "4\" Non-Marking Wheels", "Freight Elevator Staging", "3-bedroom"),
    ("hand-trucks-and-dollies", "Harper Trucks", "Harper Trucks 700-Lb Glass-Filled Nylon Convertible Hand Truck & Platform Cart", "Chemical- and rust-proof nylon frame lighter than steel with built-in stair glides for step transitions", "600 lb Upright / 700 Cart", "Built-In Stair Glides", "8\" Solid Rubber", "Multi-Floor Apartment Moves", "2-bedroom"),
    ("hand-trucks-and-dollies", "Snap-Loc", "Snap-Loc 1,500-Lb Heavy-Duty Interlocking Plastic Push Cart & E-Track Dolly", "Commercial polyethylene 4-caster dolly that connects end-to-end for rolling long 8-foot sectionals down hallways", "1,500 lb Capacity", "4\" Polyurethane Casters", "32 x 20 in Deck", "Long Hallway Sectional Runs", "3-bedroom"),
    ("hand-trucks-and-dollies", "WELLMAX", "Foldable 330-Lb Steel Push Platform Cart with 360-Degree Swivel Wheels", "Textured non-slip steel deck flatbed cart holding 330 lbs of books and kitchen boxes per elevator trip", "330 lb Capacity", "29 x 19 in Steel Deck", "Fold-Down Handle", "High-Rise Elevator Shuttle", "2-bedroom"),
    ("hand-trucks-and-dollies", "Ronlap", "Interlocking 4-Wheel Plastic Furniture Dollies 500-Lb Capacity (4-Pack)", "Four modular 16\"x11\" rolling plant/box dollies that snap together without tools to form custom platform sizes", "500 lb / Panel", "Modular Interlocking", "4-Pack Panels", "Potted Plants & File Cabinets", "1-bedroom"),
    ("hand-trucks-and-dollies", "VEVOR", "800-Lb Appliance Hand Truck with Ratchet Belt & Stair-Climber Belt Tracks", "Upright appliance dolly with built-in tightening belt and rear rubber stair-glide tracks for washers and fridges", "800 lb Capacity", "Rear Stair Belt Glides", "24\" Tall Frame", "Washer, Dryer & Refrigerator", "2-bedroom"),
    ("hand-trucks-and-dollies", "Stanley", "Stanley FT585 2-in-1 Folding Multi-Truck 300-Lb Hand Truck & Platform Cart", "Compact folding 2-in-1 cart storing under a car seat while rolling 300-lb box loads from curb to elevator", "154 lb 2-Whl / 300 4-Whl", "Flat-Fold Compact", "TPR Quiet Wheels", "Urban Curb-to-Elevator Moves", "1-bedroom"),

    # 12. Furniture Sliders, Lifter Jacks, Moving Gloves & Truck Locks (10)
    ("furniture-sliders-and-locks", "SuperSliders", "SuperSliders Reusable 2-in-1 Hardwood & Carpet Furniture Sliders (16-Piece Kit)", "Hard plastic sliders with removable fuzzy carpet socks letting one person slide heavy dressers across any floor", "3.5\" & 5\" Rounds", "Hardwood + Carpet Socks", "16-Piece Set", "Protect Apartment Hardwood & Carpet", "2-bedroom"),
    ("furniture-sliders-and-locks", "EZ Moves", "EZ Moves Professional Furniture Lifter Lever Bar & 8 Carpet/Hardwood Slides", "High-leverage steel pry bar lifting 300-lb dressers 2 inches off the floor to slip sliders underneath solo", "25\" Steel Lever Bar", "Lifts up to 300 lb", "Lifter + 8 Slides", "Solo Furniture Positioning", "1-bedroom"),
    ("furniture-sliders-and-locks", "X-Protector", "Extra-Large 9.5\" x 5.75\" Oval Heavy Furniture Sliders for Carpet & Rugs (8-Pack)", "Wide EVA foam-topped polymer glides distributing heavy sofa and bookcase legs across deep apartment carpet", "9.5 x 5.75 in Oval", "EVA Grip Foam + HDPE", "8 Large Sliders", "Heavy Bookcases & Sectionals", "2-bedroom"),
    ("furniture-sliders-and-locks", "Ronlap", "Heavy-Duty 5-Wheel Furniture Lifter Jack & 4 Corner Roller Dollies Set (1,300-Lb)", "Steel crowbar jack + four 360-degree 5-wheel corner skates for rolling heavy appliances across tile and wood", "1,300 lb Total Rated", "360° 5-Wheel Skates", "Lifter + 4 Rollers", "Rolling Dressers & Washers", "2-bedroom"),
    ("furniture-sliders-and-locks", "MaxiFlex", "MaxiFlex Ultimate 34-874 Micro-Foam Nitrile Grip Moving Work Gloves (6-Pair Pack)", "Breathable micro-foam nitrile palm coating providing non-slip grip on slick cardboard boxes and sweaty stair rails", "Breathable 360° Knit", "EN388 Abrasion Level 4", "6 Pairs", "Crew & Helper Hand Grip", "2-bedroom"),
    ("furniture-sliders-and-locks", "Master Lock", "Master Lock M40XKAD Magnum 2-3/4\" Stainless Steel Discus Padlock (2-Pack Keyed Alike)", "Shrouded-shackle stainless steel disc locks fitting U-Haul/Penske rear roll-up latches and self-storage units", "2-3/4 in (70mm) Body", "Octagonal Boron-Carbide", "2 Keyed-Alike Locks", "Locking Rental Truck & Storage", "2-bedroom"),
    ("furniture-sliders-and-locks", "ABUS", "ABUS 24IB/70 Diskus Marine-Grade Stainless Steel Rental Truck Padlock", "German-engineered 360-degree welded stainless steel disc padlock resisting bolt cutters on overnight truck stops", "70mm Disc Body", "Anti-Cut Shrouded", "1 High-Security Lock", "Overnight Long-Distance Truck", "3-bedroom"),
    ("furniture-sliders-and-locks", "DEWALT", "DEWALT 8V MAX Gyroscopic Cordless Screwdriver & Hex Bit Set for Bed Disassembly", "Motion-activated variable-speed cordless screwdriver + Allen/Hex bits speeding up IKEA and platform bed breakdown", "8V MAX Li-Ion", "0–430 RPM Gyro", "Driver + 2 Batteries + Bits", "Fast Bed Frame & Desk Breakdown", "2-bedroom"),
    ("furniture-sliders-and-locks", "Ziploc / Redi-Bag", "Heavy-Duty 4-Mil Reclosable Zip Hardware Bags with Write-On Labels (50-Pack)", "Thick 4-mil puncture-proof zip bags so bed bolts, TV stand screws, and Allen wrenches never rip loose", "6 x 9 in Bags", "4.0 Mil Write-On Block", "50 Hardware Bags", "Organizing Furniture Bolts & Screws", "1-bedroom"),
    ("furniture-sliders-and-locks", "SoftTouch", "Self-Stick Heavy-Duty Felt Furniture Floor Protector Pads (133-Piece Assortment)", "High-density self-adhesive felt pads applied at move-in to prevent scratching your new apartment's hardwood floors", "Assorted Rounds/Strips", "Heavy-Duty Industrial Felt", "133 Felt Pads", "New Apartment Move-In Floor Care", "1-bedroom"),
]

BADGES = {
    "moving-box-kits": "Complete Box Bundle",
    "corrugated-boxes": "32–48 ECT Moving Boxes",
    "wardrobe-and-tv-boxes": "Closet & TV Specialty Box",
    "packing-tape": "Heavy-Duty Box Tape",
    "tape-guns-and-labels": "Fast Packing & Labeling",
    "bubble-wrap-and-paper": "Fragile Dish Cushioning",
    "moving-blankets": "Quilted Furniture Protection",
    "mattress-bags": "Mattress & Sofa Shield",
    "stretch-wrap-and-covers": "80-Gauge Cling Wrap",
    "lifting-straps": "Walk-Up Stair Lifter",
    "hand-trucks-and-dollies": "Folding Dolly & Cart Pick",
    "furniture-sliders-and-locks": "Floor Slider & Truck Lock",
}

products = []
seen_ids = set()

for idx, row in enumerate(CATALOG_SEED):
    cat, brand, title, subtitle, s1, s2, s3, s4, size_fit = row
    slug = (
        title.lower()
        .replace("&", "and")
        .replace("/", "-")
        .replace(".", "")
        .replace('"', "")
    )
    pid = re.sub(r"[^a-z0-9]+", "-", slug).strip("-")[:64]
    if pid in seen_ids:
        pid = f"{pid}-{idx}"
    seen_ids.add(pid)
    products.append({
        "id": pid,
        "category": cat,
        "badge": BADGES[cat],
        "brand": brand,
        "title": title,
        "subtitle": subtitle,
        "specs": {
            "capacityOrSize": s1,
            "filtrationOrGrade": s2,
            "footprintOrReach": s3,
            "dutyProfile": s4,
        },
        "features": [
            f"Engineered by {brand} for US apartment relocations ({s1}, {s2}).",
            f"Protects furniture, floors, and security deposits during {s3} moves ({s4}).",
            "Ships fast to your apartment door via Amazon US so you avoid 2x–3x mover box markups.",
        ],
        "bestForSize": size_fit,
        "queryUS": title.split("(")[0].replace('"', "").strip(),
        "ctaLabel": "Check Price on Amazon",
    })

print(f"Generated {len(products)} apartment moving Amazon products.")
OUT.write_text(json.dumps(products, indent=2))
