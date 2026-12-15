import { Color, Observable, View } from '@nativescript/core';
import { isAndroid, isIOS } from "@nativescript/core/platform";
import { BarkoderViewAndroid } from './barkoder-nativescript.android';
import { BarkoderViewIOS } from './barkoder-nativescript.ios';



let BarkoderView: typeof View;

if (isAndroid) {
    BarkoderView = require('./barkoder-nativescript.android').BarkoderViewAndroid;
} else if (isIOS) {
    BarkoderView = require('./barkoder-nativescript.ios').BarkoderViewIOS;
}

export { BarkoderView };

export namespace BarkoderConstants {


export enum DecoderType {
  Aztec = 0,
  AztecCompact = 1,
  QR = 2,
  QRMicro = 3,
  Code128 = 4,
  Code93 = 5,
  Code39 = 6,
  Codabar = 7,
  Code11 = 8,
  Msi = 9,
  UpcA = 10,
  UpcE = 11,
  UpcE1 = 12,
  Ean13 = 13,
  Ean8 = 14,
  PDF417 = 15,
  PDF417Micro = 16,
  Datamatrix = 17,
  Code25 = 18,
  Interleaved25 = 19,
  ITF14 = 20,
  IATA25 = 21,
  Matrix25 = 22,
  Datalogic25 = 23,
  COOP25 = 24,
  Code32 = 25,
  Telepen = 26,
  Dotcode = 27,
  IDDocument = 28,
  Databar14 = 29,
  DatabarLimited = 30,
  DatabarExpanded = 31,
  PostalIMB = 32,
  Postnet = 33,
  Planet = 34,
  AustralianPost = 35,
  RoyalMail = 36,
  KIX = 37,
  JapanesePost = 38,
  MaxiCode = 39,
  OCRText = 40

}

export enum FormattingType {
  Disabled = 0,
  Automatic = 1,
  GS1 = 2,
  AAMVA = 3,
  SADL = 4,
  BCBP = 5
}

export enum DecodingSpeed {
  Fast = 0,
  Normal = 1,
  Slow = 2,
  Rigorous = 3
}

export enum BarkoderResolution {
  HD = 'HD',
  FHD = 'Full HD',
  UHD = 'Ultra HD'

}

export enum MsiChecksumType {
  Disabled = 0,
  Mod10 = 1,
  Mod11 = 2,
  Mod1010 = 3,
  Mod1110 = 4,
  Mod11IBM = 5,
  Mod1110IBM = 6
}

export enum Code11ChecksumType {
  Disabled = 0,
  Single = 1,
  Double = 2
}

export enum Code39ChecksumType {
  Disabled = 0,
  Enabled = 1
}

export enum IdDocumentMasterChecksumType {
  Disabled = 0,
  Enabled = 1
}

  export enum BarkoderCameraPosition {
    Back = 0,
    Front = 1
  }

  export enum BarkoderARMode {
    OFF = 0,
    InteractiveDisabled = 1,
    InteractiveEnabled = 2,
    NonInteractive = 3,
    MatchFilter = 4
  }

  export enum BarkoderARHeaderShowMode {
    NEVER = 0,
    ALWAYS = 1,
    ONSELECTED = 2
  }

  export enum BarkoderARLocationType {
    NONE = 0,
    TIGHT = 1,
    BOUNDINGBOX = 2
  }

  export enum BarkoderAROverlayRefresh {
    SMOOTH = 0,
    NORMAL = 1
  }

  export enum BarkoderRoiCenterMark {
    NONE = 0,
    CROSSHAIR = 1,
    POINT = 2
  }

export class Common extends Observable {

}

export interface BarkoderResultCallback {
  scanningFinished(results: any[], thumbnails: any[], resultImage: any): void;
}

export interface MaxZoomAvailableCallback {
   onMaxZoomAvailable(maxZoomFactor: any)
}

export interface FlashAvailableCallback {
  onFlashAvailable(isFlashAvailable: any)
}

export class BarkoderConfig {
  locationLineColor?: string;
  locationLineWidth?: number;
  roiLineColor?: string;
  roiLineWidth?: number;
  roiOverlayBackgroundColor?: string;
  closeSessionOnResultEnabled?: boolean;
  imageResultEnabled?: boolean;
  locationInImageResultEnabled?: boolean;
  locationInPreviewEnabled?: boolean;
  pinchToZoomEnabled?: boolean;
  regionOfInterestVisible?: boolean;
  barkoderResolution?: number | BarkoderResolution;
  beepOnSuccessEnabled?: boolean;
  vibrateOnSuccessEnabled?: boolean;
  decoder?: DekoderConfig;

  constructor(config: Partial<BarkoderConfig>) {
      Object.assign(this, config);
  }

  /**
   * The native SDKs read colors as signed ARGB ints (see the SDK's templates.json);
   * Android's JSONObject.getInt() rejects a "#RRGGBB" string and aborts the whole config.
   */
  private static colorToArgbInt(value: any): number | undefined {
      if (value === null || value === undefined) return undefined;
      if (typeof value === 'number') return value | 0;
      return new Color(value).argb | 0;
  }

  /** barkoderResolution is an int natively (HD = 0, FHD = 1, UHD = 2). */
  private static resolutionToInt(value: any): number | undefined {
      if (value === null || value === undefined) return undefined;
      if (typeof value === 'number') return value;
      switch (value) {
          case BarkoderResolution.HD: return 0;
          case BarkoderResolution.FHD: return 1;
          case BarkoderResolution.UHD: return 2;
          default: return undefined;
      }
  }

  toJsonString(): string {
      const configAsJson: { [key: string]: any } = {
          "locationLineColor": BarkoderConfig.colorToArgbInt(this.locationLineColor),
          "locationLineWidth": this.locationLineWidth,
          "roiLineColor": BarkoderConfig.colorToArgbInt(this.roiLineColor),
          "roiLineWidth": this.roiLineWidth,
          "roiOverlayBackgroundColor": BarkoderConfig.colorToArgbInt(this.roiOverlayBackgroundColor),
          "closeSessionOnResultEnabled": this.closeSessionOnResultEnabled,
          "imageResultEnabled": this.imageResultEnabled,
          "locationInImageResultEnabled": this.locationInImageResultEnabled,
          "locationInPreviewEnabled": this.locationInPreviewEnabled,
          "pinchToZoomEnabled": this.pinchToZoomEnabled,
          "regionOfInterestVisible": this.regionOfInterestVisible,
          "barkoderResolution": BarkoderConfig.resolutionToInt(this.barkoderResolution),
          "beepOnSuccessEnabled": this.beepOnSuccessEnabled,
          "vibrateOnSuccessEnabled": this.vibrateOnSuccessEnabled,
          "decoder": this.decoder ? this.decoder.toMap() : undefined
      };

      return JSON.stringify(configAsJson);
  }
}



export class DekoderConfig {
  aztec?: BarcodeConfig;
  aztecCompact?: BarcodeConfig;
  qr?: BarcodeConfig;
  qrMicro?: BarcodeConfig;
  code128?: BarcodeConfigWithLength;
  code93?: BarcodeConfigWithLength;
  code39?: Code39BarcodeConfig;
  codabar?: BarcodeConfigWithLength;
  code11?: Code11BarcodeConfig;
  msi?: MSIBarcodeConfig;
  upcA?: BarcodeConfig;
  upcE?: BarcodeConfig;
  upcE1?: BarcodeConfig;
  ean13?: BarcodeConfig;
  ean8?: BarcodeConfig;
  pdf417?: BarcodeConfig;
  pdf417Micro?: BarcodeConfig;
  datamatrix?: DatamatrixBarcodeConfig;
  code25?: BarcodeConfig;
  interleaved25?: BarcodeConfig;
  itf14?: BarcodeConfig;
  iata25?: BarcodeConfig;
  matrix25?: BarcodeConfig;
  datalogic25?: BarcodeConfig;
  coop25?: BarcodeConfig;
  code32?: BarcodeConfig;
  telepen?: BarcodeConfig;
  dotcode?: BarcodeConfig;
  idDocument?: IdDocumentBarcodeConfig | BarcodeConfig;
  databar14?: BarcodeConfig;
  databarExpanded?: BarcodeConfig;
  databarLimited?: BarcodeConfig;
  postalIMB?: BarcodeConfig;
  postnet?: BarcodeConfig;
  planet?: BarcodeConfig;
  australianPost?: BarcodeConfig;
  royalMail?: BarcodeConfig;
  kix?: BarcodeConfig;
  japanesePost?: BarcodeConfig;
  /** @deprecated misspelled; use japanesePost */
  japanasePost?: BarcodeConfig;
  maxicode?: BarcodeConfig;
  ocrText?: BarcodeConfig;
  general?: GeneralSettings;

  constructor(config: Partial<DekoderConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    const map = {
      'Aztec': this.aztec?.toMap(),
      'Aztec Compact': this.aztecCompact?.toMap(),
      'QR': this.qr?.toMap(),
      'QR Micro': this.qrMicro?.toMap(),
      'Code 128': this.code128?.toMap(),
      'Code 93': this.code93?.toMap(),
      'Code 39': this.code39?.toMap(),
      'Codabar': this.codabar?.toMap(),
      'Code 11': this.code11?.toMap(),
      'MSI': this.msi?.toMap(),
      'Upc-A': this.upcA?.toMap(),
      'Upc-E': this.upcE?.toMap(),
      'Upc-E1': this.upcE1?.toMap(),
      'Ean-13': this.ean13?.toMap(),
      'Ean-8': this.ean8?.toMap(),
      'PDF 417': this.pdf417?.toMap(),
      'PDF 417 Micro': this.pdf417Micro?.toMap(),
      'Datamatrix': this.datamatrix?.toMap(),
      'Code 25': this.code25?.toMap(),
      'Interleaved 2 of 5': this.interleaved25?.toMap(),
      'ITF 14': this.itf14?.toMap(),
      'IATA 25': this.iata25?.toMap(),
      'Matrix 25': this.matrix25?.toMap(),
      'Datalogic 25': this.datalogic25?.toMap(),
      'COOP 25': this.coop25?.toMap(),
      'Code 32': this.code32?.toMap(),   
      'Telepen': this.telepen?.toMap(), 
      'Dotcode': this.dotcode?.toMap(),
      // The Android SDK reads "masterChecksum" unconditionally for ID Document,
      // so it is always sent (Disabled unless set, as in the SDK templates).
      'ID Document': this.idDocument
        ? { masterChecksum: IdDocumentMasterChecksumType.Disabled, ...this.idDocument.toMap() }
        : undefined,
      'Databar 14': this.databar14?.toMap(),
      'Databar Expanded': this.databarExpanded?.toMap(),
      'Databar Limited': this.databarLimited?.toMap(),
      'Postal IMB': this.postalIMB?.toMap(),
      'Postnet': this.postnet?.toMap(),
      'Planet': this.planet?.toMap(),
      'Australian Post': this.australianPost?.toMap(),
      'Royal Mail': this.royalMail?.toMap(),
      'KIX': this.kix?.toMap(),
      'Japanese Post': (this.japanesePost ?? this.japanasePost)?.toMap(),
      'MaxiCode': this.maxicode?.toMap(),
      'OCR Text': this.ocrText?.toMap(),
      'general': this.general?.toMap()
    }

    return map;
  }
}

export class BarcodeConfig {
  enabled?: boolean;

  constructor(config: Partial<BarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    const map = {
      "enabled": this.enabled
    }

    return map;
  }
}

export class BarcodeConfigWithLength {
  enabled?: boolean;
  private minLength?: number;
  private maxLength?: number;

  constructor(config: Partial<BarcodeConfigWithLength>) {
    Object.assign(this, config);
  }

  toMap() {
    const map = {
      "enabled": this.enabled,
      "minimumLength": this.minLength,
      "maximumLength": this.maxLength
    }

    return map;
  }

  setLengthRange(minLength: number, maxLength: number) {
    this.minLength = minLength;
    this.maxLength = maxLength;
  }
}

export class MSIBarcodeConfig {
  enabled?: boolean;
  private minLength?: number;
  private maxLength?: number;
  checksum?: MsiChecksumType;

  constructor(config: Partial<MSIBarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    let map: { [key: string]: any } = {
      "enabled": this.enabled,
      "minimumLength": this.minLength,
      "maximumLength": this.maxLength,
      "checksum": this.checksum
    }

    return map;
  }

  setLengthRange(minLength: number, maxLength: number) {
    this.minLength = minLength;
    this.maxLength = maxLength;
  }
}

export class Code39BarcodeConfig {
  enabled?: boolean;
  private minLength?: number;
  private maxLength?: number;
  checksum?: Code39ChecksumType;

  constructor(config: Partial<Code39BarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    let map: { [key: string]: any } = {
      "enabled": this.enabled,
      "minimumLength": this.minLength,
      "maximumLength": this.maxLength,
      "checksum": this.checksum
    }

    return map;
  }

  setLengthRange(minLength: number, maxLength: number) {
    this.minLength = minLength;
    this.maxLength = maxLength;
  }
}

export class Code11BarcodeConfig {
  enabled?: boolean;
  private minLength?: number;
  private maxLength?: number;
  checksum?: Code11ChecksumType;

  constructor(config: Partial<Code11BarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    let map: { [key: string]: any } = {
      "enabled": this.enabled,
      "minimumLength": this.minLength,
      "maximumLength": this.maxLength,
      "checksum": this.checksum
    }

    return map;
  }

  setLengthRange(minLength: number, maxLength: number) {
    this.minLength = minLength;
    this.maxLength = maxLength;
  }
}

export class IdDocumentBarcodeConfig {
  enabled?: boolean;
  masterChecksum?: IdDocumentMasterChecksumType;

  constructor(config: Partial<IdDocumentBarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    const map: { [key: string]: any } = {
      "enabled": this.enabled
    }
    if (this.masterChecksum != null) {
      map["masterChecksum"] = this.masterChecksum;
    }

    return map;
  }
}

export class DatamatrixBarcodeConfig {
  enabled?: boolean;
  dpmMode?: number;
  private minLength?: number;
  private maxLength?: number;

  constructor(config: Partial<DatamatrixBarcodeConfig>) {
    Object.assign(this, config);
  }

  toMap() {
    let map: { [key: string]: any } = {
      "enabled": this.enabled,
      "dpmMode": this.dpmMode,
      "minimumLength": this.minLength,
      "maximumLength": this.maxLength,
    }

    return map;
  }

  setLengthRange(minLength: number, maxLength: number) {
    this.minLength = minLength;
    this.maxLength = maxLength;
  }
}


  export class QRBarcodeConfig {
    enabled?: boolean;
    dpmMode?: number;
    private minLength?: number;
    private maxLength?: number;

    constructor(config: Partial<QRBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

  export class QRMicroBarcodeConfig {
    enabled?: boolean;
    dpmMode?: number;
    private minLength?: number;
    private maxLength?: number;

    constructor(config: Partial<QRMicroBarcodeConfig>) {
      Object.assign(this, config);
    }

    toMap() {
      let map: { [key: string]: any } = {
        "enabled": this.enabled,
        "dpmMode": this.dpmMode,
        "minimumLength": this.minLength,
        "maximumLength": this.maxLength,
      }

      return map;
    }

    setLengthRange(minLength: number, maxLength: number) {
      this.minLength = minLength;
      this.maxLength = maxLength;
    }
  }

export class GeneralSettings {
  threadsLimit?: number;
  decodingSpeed?: DecodingSpeed;
  roiX?: number;
  roiY?: number;
  roiWidth?: number;
  roiHeight?: number;
  formattingType?: FormattingType;
  encodingCharacterSet?: string;
  upcEanDeblur?: number;
  enableMisshaped1D? : number;

  constructor(config: Partial<GeneralSettings>) {
    Object.assign(this, config);
  }

  toMap() {
    let map: { [key: string]: any } = {
      "maxThreads": this.threadsLimit,
      "decodingSpeed": this.decodingSpeed,
      "roi_x": this.roiX,
      "roi_y": this.roiY,
      "roi_w": this.roiWidth,
      "roi_h": this.roiHeight,
      "formattingType": this.formattingType,
      "encodingCharacterSet": this.encodingCharacterSet,
      "upcEanDeblur": this.upcEanDeblur,
      "enableMisshaped1D": this.enableMisshaped1D
    }

    return map;
  }

  setROI(x: number, y: number, width: number, height: number) {
    this.roiX = x;
    this.roiY = y;
    this.roiWidth = width;
    this.roiHeight = height;
  }
}

}









  




