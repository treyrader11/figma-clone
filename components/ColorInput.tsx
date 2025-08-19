// components/ColorInput.tsx - Create this if you need a color input component

import React from "react";

interface ColorInputProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

export const ColorInput: React.FC<ColorInputProps> = ({
  value,
  onChange,
  label,
  className = "",
}) => {
  // Ensure the value is always a valid hex color
  const validColor =
    value && value.startsWith("#") && value.length === 7 ? value : "#aabbcc";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    // Only call onChange if it's a valid hex color
    if (newColor.startsWith("#") && newColor.length === 7) {
      onChange(newColor);
    }
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className='text-xs font-medium text-gray-700'>{label}</label>
      )}
      <input
        type='color'
        value={validColor}
        onChange={handleChange}
        className='h-8 w-full cursor-pointer rounded border border-gray-300'
      />
    </div>
  );
};
