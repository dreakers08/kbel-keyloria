import { SECRET_PICTURE_MAP } from "@/lib/secret-pictures";

interface Props {
  id: string;
  size?: number;
  className?: string;
}

export function SecretPictureIcon({ id, size = 56, className = "" }: Props) {
  const pic = SECRET_PICTURE_MAP[id];
  if (!pic) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-label={pic.label}
      className={className}
      style={{ backgroundColor: pic.bg }}
    >
      {pic.grid.map((row, y) =>
        [...row].map((ch, x) => {
          const fill = pic.palette[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        }),
      )}
    </svg>
  );
}
