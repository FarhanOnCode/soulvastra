import React, { useState, useRef } from 'react';
import { 
  Upload, 
  X, 
  Image as ImageIcon, 
  Check, 
  AlertCircle, 
  RotateCw, 
  Layers, 
  Trash2,
  Star
} from 'lucide-react';
import { api } from '../../services/api';

interface ProductImageUploaderProps {
  frontImage?: string;
  backImage?: string;
  sideImage?: string;
  detailImages?: string[];
  onChange: (images: {
    frontImage?: string;
    backImage?: string;
    sideImage?: string;
    detailImages?: string[];
  }) => void;
}

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({
  frontImage,
  backImage,
  sideImage,
  detailImages = [],
  onChange
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);
  const generalInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      return `"${file.name}" is not supported. Please upload JPG, PNG, or WebP.`;
    }
    const maxSize = 15 * 1024 * 1024; // 15MB
    if (file.size > maxSize) {
      return `"${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max size is 15MB.`;
    }
    return null;
  };

  const uploadFiles = async (files: FileList | File[], targetSlot?: 'front' | 'back' | 'side' | 'detail') => {
    setErrorMessage('');
    setSuccessMessage('');
    const fileArray = Array.from(files);

    if (fileArray.length === 0) return;

    for (const f of fileArray) {
      const err = validateFile(f);
      if (err) {
        setErrorMessage(err);
        return;
      }
    }

    try {
      setIsUploading(true);
      const res = await api.uploadPhotos(fileArray);
      
      if (res.success && res.images.length > 0) {
        const uploadedUrls = res.images.map(img => img.url);

        if (targetSlot === 'front') {
          onChange({ frontImage: uploadedUrls[0], backImage, sideImage, detailImages });
          setSuccessMessage('Front photograph uploaded successfully.');
        } else if (targetSlot === 'back') {
          onChange({ frontImage, backImage: uploadedUrls[0], sideImage, detailImages });
          setSuccessMessage('Back photograph uploaded successfully.');
        } else if (targetSlot === 'side') {
          onChange({ frontImage, backImage, sideImage: uploadedUrls[0], detailImages });
          setSuccessMessage('Side photograph uploaded successfully.');
        } else {
          // Automatic slot assignment:
          // If no front image yet, first goes to front
          // If no back image yet, next goes to back
          let newFront = frontImage;
          let newBack = backImage;
          const newDetails = [...detailImages];

          uploadedUrls.forEach((url, i) => {
            if (!newFront && i === 0) {
              newFront = url;
            } else if (!newBack && (!newFront || i === 1)) {
              newBack = url;
            } else {
              newDetails.push(url);
            }
          });

          onChange({
            frontImage: newFront,
            backImage: newBack,
            sideImage,
            detailImages: newDetails
          });

          setSuccessMessage(`${uploadedUrls.length} photograph(s) uploaded and saved.`);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Image upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop handlers
  const handleDrop = (e: React.DragEvent, slot: 'front' | 'back' | 'side' | 'general') => {
    e.preventDefault();
    setDragOverSlot(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadFiles(e.dataTransfer.files, slot === 'general' ? undefined : slot);
    }
  };

  const handleDragOver = (e: React.DragEvent, slot: string) => {
    e.preventDefault();
    setDragOverSlot(slot);
  };

  const handleDragLeave = () => {
    setDragOverSlot(null);
  };

  // Set any detail photo as primary
  const makePrimary = (url: string) => {
    const remaining = detailImages.filter(u => u !== url);
    if (frontImage) remaining.unshift(frontImage);
    onChange({
      frontImage: url,
      backImage,
      sideImage,
      detailImages: remaining
    });
  };

  // Remove photo from slot
  const removeSlot = (slot: 'front' | 'back' | 'side') => {
    if (slot === 'front') onChange({ frontImage: undefined, backImage, sideImage, detailImages });
    if (slot === 'back') onChange({ frontImage, backImage: undefined, sideImage, detailImages });
    if (slot === 'side') onChange({ frontImage, backImage, sideImage: undefined, detailImages });
  };

  const removeDetail = (url: string) => {
    onChange({
      frontImage,
      backImage,
      sideImage,
      detailImages: detailImages.filter(u => u !== url)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-mono uppercase tracking-widest text-white font-bold">
            PRODUCT PHOTOGRAPHS
          </label>
          <span className="text-[11px] font-mono text-gray-400">
            Upload your real T-shirt, hoodie, or clothing photos directly from your device.
          </span>
        </div>

        {isUploading && (
          <div className="flex items-center gap-2 text-xs font-mono text-[#C4151C] animate-pulse">
            <RotateCw className="w-4 h-4 animate-spin" />
            <span>SAVING TO REPOSITORY...</span>
          </div>
        )}
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3 bg-red-950/40 border border-red-800/50 rounded flex items-center gap-2 text-xs font-mono text-red-300">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-2.5 bg-green-950/40 border border-green-800/50 rounded flex items-center gap-2 text-xs font-mono text-green-300">
          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* THREE SPECIALIZED PRODUCT SLOTS (FRONT, BACK, SIDE) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* SLOT 1: FRONT VIEW (Primary Rail Photograph) */}
        <div 
          onDrop={(e) => handleDrop(e, 'front')}
          onDragOver={(e) => handleDragOver(e, 'front')}
          onDragLeave={handleDragLeave}
          className={`relative border-2 border-dashed rounded-lg p-3 flex flex-col items-center justify-between min-h-[220px] transition-all ${
            dragOverSlot === 'front' 
              ? 'border-[#C4151C] bg-[#1a0a0b]' 
              : frontImage ? 'border-[#333] bg-[#111]' : 'border-[#262626] bg-[#0c0c0c] hover:border-gray-500'
          }`}
        >
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-white flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-400 fill-current" />
              FRONT VIEW (PRIMARY)
            </span>
            {frontImage && (
              <button
                type="button"
                onClick={() => removeSlot('front')}
                className="text-gray-500 hover:text-red-400 p-0.5"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {frontImage ? (
            <div className="relative w-full flex-1 flex items-center justify-center bg-[#070707] rounded p-2 overflow-hidden group">
              <img
                src={frontImage}
                alt="Product Front"
                className="max-h-36 max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => frontInputRef.current?.click()}
                className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-mono text-white gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <div 
              onClick={() => frontInputRef.current?.click()}
              className="flex-1 w-full flex flex-col items-center justify-center cursor-pointer text-center p-3"
            >
              <Upload className="w-7 h-7 text-gray-500 mb-2" />
              <span className="text-xs font-mono font-bold text-gray-300">Click or Drag Front Photo</span>
              <span className="text-[10px] font-mono text-gray-500 mt-1">Appears on the rail</span>
            </div>
          )}

          <input
            ref={frontInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files, 'front')}
          />
        </div>

        {/* SLOT 2: BACK VIEW (For 3D Flip Card) */}
        <div 
          onDrop={(e) => handleDrop(e, 'back')}
          onDragOver={(e) => handleDragOver(e, 'back')}
          onDragLeave={handleDragLeave}
          className={`relative border-2 border-dashed rounded-lg p-3 flex flex-col items-center justify-between min-h-[220px] transition-all ${
            dragOverSlot === 'back' 
              ? 'border-[#C4151C] bg-[#1a0a0b]' 
              : backImage ? 'border-[#333] bg-[#111]' : 'border-[#262626] bg-[#0c0c0c] hover:border-gray-500'
          }`}
        >
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-white flex items-center gap-1">
              <Layers className="w-3 h-3 text-[#C4151C]" />
              BACK VIEW (3D FLIP)
            </span>
            {backImage && (
              <button
                type="button"
                onClick={() => removeSlot('back')}
                className="text-gray-500 hover:text-red-400 p-0.5"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {backImage ? (
            <div className="relative w-full flex-1 flex items-center justify-center bg-[#070707] rounded p-2 overflow-hidden group">
              <img
                src={backImage}
                alt="Product Back"
                className="max-h-36 max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => backInputRef.current?.click()}
                className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-mono text-white gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <div 
              onClick={() => backInputRef.current?.click()}
              className="flex-1 w-full flex flex-col items-center justify-center cursor-pointer text-center p-3"
            >
              <Upload className="w-7 h-7 text-gray-500 mb-2" />
              <span className="text-xs font-mono font-bold text-gray-300">Click or Drag Back Photo</span>
              <span className="text-[10px] font-mono text-gray-500 mt-1">Appears when user clicks [BACK]</span>
            </div>
          )}

          <input
            ref={backInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files, 'back')}
          />
        </div>

        {/* SLOT 3: SIDE / PROFILE VIEW (Hanger Drape) */}
        <div 
          onDrop={(e) => handleDrop(e, 'side')}
          onDragOver={(e) => handleDragOver(e, 'side')}
          onDragLeave={handleDragLeave}
          className={`relative border-2 border-dashed rounded-lg p-3 flex flex-col items-center justify-between min-h-[220px] transition-all ${
            dragOverSlot === 'side' 
              ? 'border-[#C4151C] bg-[#1a0a0b]' 
              : sideImage ? 'border-[#333] bg-[#111]' : 'border-[#262626] bg-[#0c0c0c] hover:border-gray-500'
          }`}
        >
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-white flex items-center gap-1">
              <ImageIcon className="w-3 h-3 text-gray-400" />
              SIDE / PROFILE (OPTIONAL)
            </span>
            {sideImage && (
              <button
                type="button"
                onClick={() => removeSlot('side')}
                className="text-gray-500 hover:text-red-400 p-0.5"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {sideImage ? (
            <div className="relative w-full flex-1 flex items-center justify-center bg-[#070707] rounded p-2 overflow-hidden group">
              <img
                src={sideImage}
                alt="Product Side"
                className="max-h-36 max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => sideInputRef.current?.click()}
                className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-mono text-white gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <div 
              onClick={() => sideInputRef.current?.click()}
              className="flex-1 w-full flex flex-col items-center justify-center cursor-pointer text-center p-3"
            >
              <Upload className="w-7 h-7 text-gray-500 mb-2" />
              <span className="text-xs font-mono font-bold text-gray-300">Click or Drag Side Photo</span>
              <span className="text-[10px] font-mono text-gray-500 mt-1">If empty, realistic drape SVG is used</span>
            </div>
          )}

          <input
            ref={sideInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files, 'side')}
          />
        </div>
      </div>

      {/* MULTIPLE DETAIL / CLOSE-UP PHOTOGRAPHS GALLERY */}
      {detailImages.length > 0 && (
        <div className="pt-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-2">
            ADDITIONAL DETAIL SHOTS ({detailImages.length}):
          </span>
          <div className="flex flex-wrap gap-3">
            {detailImages.map((url, idx) => (
              <div 
                key={idx} 
                className="relative w-20 h-24 bg-[#111] border border-[#2E2E2E] rounded overflow-hidden group p-1 flex items-center justify-center"
              >
                <img src={url} alt={`Detail ${idx}`} className="max-h-full max-w-full object-contain" />
                <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-around p-1">
                  <button
                    type="button"
                    onClick={() => makePrimary(url)}
                    className="text-[9px] font-mono bg-[#C4151C] text-white px-1.5 py-0.5 rounded"
                    title="Set as front primary"
                  >
                    Primary
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDetail(url)}
                    className="text-red-400 hover:text-white"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BULK MULTI-IMAGE UPLOADER DRAG ZONE */}
      <div
        onDrop={(e) => handleDrop(e, 'general')}
        onDragOver={(e) => handleDragOver(e, 'general')}
        onDragLeave={handleDragLeave}
        onClick={() => generalInputRef.current?.click()}
        className={`border border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          dragOverSlot === 'general' ? 'border-[#C4151C] bg-[#1a0a0b]' : 'border-[#282828] bg-[#0E0E0E] hover:border-[#444]'
        }`}
      >
        <div className="flex items-center justify-center gap-2 text-xs font-mono text-gray-400">
          <Upload className="w-4 h-4 text-[#C4151C]" />
          <span>Need to upload multiple pictures at once? <strong>Click to select multiple files</strong> or drag them here.</span>
        </div>
        <input
          ref={generalInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
      </div>
    </div>
  );
};
