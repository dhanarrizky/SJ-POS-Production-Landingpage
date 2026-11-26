import React from "react"
import {
  Shirt,
  Store,
  Smartphone,
  Receipt,
  Boxes,
  Package,
  UtensilsCrossed,
  Layers,
  Sparkles,
  ShoppingBag,
  LucideProps,
} from "lucide-react"

interface DynamicProductIconProps extends LucideProps {
  name?: string
  className?: string
  size?: number | string
}

export const DynamicProductIcon: React.FC<DynamicProductIconProps> = ({
  name = "",
  className = "",
  size = 22,
  ...props
}) => {
  const cleanName = (name || "")
    .toLowerCase()
    .replace(/^fa-(solid|regular|brands)\s+/, "")
    .replace(/^fa-/, "")
    .trim()

  switch (cleanName) {
    case "shirt":
    case "tshirt":
    case "laundry":
      return <Shirt size={size} className={className} {...props} />
    case "store":
    case "shop":
    case "retail":
      return <Store size={size} className={className} {...props} />
    case "mobile-screen-button":
    case "mobile-screen":
    case "mobile":
    case "smartphone":
    case "digital":
      return <Smartphone size={size} className={className} {...props} />
    case "cash-register":
    case "receipt":
    case "kasir":
      return <Receipt size={size} className={className} {...props} />
    case "boxes-stacked":
    case "boxes":
    case "stok":
      return <Boxes size={size} className={className} {...props} />
    case "burger":
    case "utensils":
    case "food":
    case "fnb":
      return <UtensilsCrossed size={size} className={className} {...props} />
    case "shopping-bag":
    case "bag":
      return <ShoppingBag size={size} className={className} {...props} />
    case "layers":
      return <Layers size={size} className={className} {...props} />
    case "sparkles":
      return <Sparkles size={size} className={className} {...props} />
    case "box":
    case "package":
    default:
      return <Package size={size} className={className} {...props} />
  }
}

export default DynamicProductIcon
