import { BarkoderConstants } from "./barkoder-nativescript.common";
import { Color, View } from "@nativescript/core";
import { ios } from "@nativescript/core/application";
import { ImageSource } from '@nativescript/core';
import { Utils } from '@nativescript/core';

export class BarkoderViewIOS extends View {
  public bkdView: any;
  public licenseKeyProperty: any;
  private _licenseKey: string;
  // The iOS SDK has setters only for these two: the last values set
  private _roiExposureMetering: number = 0;
  private _exposureCompensationSequence: number[] = [];
  // The SDK has no getters for these: the last value set through the plugin, starting at the SDK's defaults
  private _flashEnabled: boolean = false;
  private _cameraPosition: BarkoderConstants.BarkoderCameraPosition = BarkoderConstants.BarkoderCameraPosition.Back;
  private _centricFocusAndExposure: boolean = false;
  private _dynamicExposure: number = 0;
  private _videoStabilization: boolean = false;
  private _customOptionsGlobal: { [option: string]: number } = {};

  constructor() {
    super();
    this.bkdView = BarkoderView.new();
    this.nativeView = this.bkdView;
  }

  /**
   * Initiates the barcode scanning process, allowing the application to detect and decode barcodes from the device's camera feed
   */
  startScanning(callback: BarkoderConstants.BarkoderResultCallback): void {
    const resultDelegate = new BarkoderViewWraper(callback);
    ios.delegate = resultDelegate;
    this.bkdView.startScanningError(resultDelegate);
  }

  freezeScanning() {
    this.bkdView.freezeScanning()
  }

  unfreezeScanning() {
    this.bkdView.unfreezeScanning()
  }

  scanImage(base64Image: string, callback: BarkoderConstants.BarkoderResultCallback): void {

    // Convert Base64 to UIImage
    const uiImage = this.convertBase64ToUIImage(base64Image);
    const resultDelegate = new BarkoderViewWraper(callback);
    ios.delegate = resultDelegate;
    BarkoderHelper.scanImageBkdConfigResultDelegate(uiImage,this.bkdView.config, resultDelegate)
  }

  convertBase64ToUIImage(base64String: string): UIImage | null {
    if (!base64String) {
      console.warn('Invalid Base64 string provided');
      return null;
    }

    // Decode the Base64 string to NSData
    const imageData = NSData.alloc().initWithBase64EncodedStringOptions(base64String, 0); // Using 0 as the option

    if (!imageData) {
      console.warn('Failed to decode Base64 string to NSData');
      return null;
    }

    // Create a UIImage from NSData
    const uiImage = UIImage.imageWithData(imageData);
    return uiImage;
  }

  /**
   * Halts the barcode scanning process, stopping the camera from capturing and processing barcode information
   */
  stopScanning(): void {
    this.bkdView.stopScanning();
  }

  /**
   * Halts the barcode scanning process, stopping the camera from capturing and processing barcode information
   */
  pauseScanning(): void {
    this.bkdView.pauseScanning();
  }

  /**
   * Checks whether the device has a built-in flash (torch) that can be used for illumination during barcode scanning
   */
  isFlashAvailable(
    callback: BarkoderConstants.FlashAvailableCallback
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.bkdView.isFlashAvailable((flashAvailable: boolean) => {
        resolve(flashAvailable);
        callback.onFlashAvailable(flashAvailable);
      });
    });
  }

  /**
   * Enables or disables the device's flash (torch) for illumination during barcode scanning
   */
  setFlashEnabled(enabled: boolean): void {
    this._flashEnabled = enabled;
    this.bkdView.setFlash(enabled);
  }

  // The last value given to setFlashEnabled (the SDK has no getter); false before that
  isFlashEnabled(): boolean {
    return this._flashEnabled;
  }

  setPreviewMirrored(mirrored: boolean = true): void {
    this.bkdView.previewMirrored = mirrored;
  }

  isPreviewMirrored(): boolean {
    return this.bkdView.previewMirrored;
  }

  captureImage(): void {
    this.bkdView.captureImage();
  }

  /**
   * Retrieves the maximum available zoom factor for the device's camera
   */
  getMaxZoomFactor(
    callback: BarkoderConstants.MaxZoomAvailableCallback
  ): Promise<number> {
    return new Promise((resolve, reject) => {
      this.bkdView.getMaxZoomFactor((maxZoomFactor: number) => {
        resolve(maxZoomFactor);
        callback.onMaxZoomAvailable(maxZoomFactor);
      });
    });
  }

  /**
   * Sets the zoom factor for the device's camera, adjusting the level of zoom during barcode scanning
   */
  setZoomFactor(zoomFactor: number): void {
    this.bkdView.setZoomFactor(zoomFactor);
  }

  /**
   * Retrieves the hexadecimal color code representing the line color used to indicate the location of detected barcodes
   */
  getLocationLineColorHex(): any {
    return this.bkdView.config.locationLineColor;
  }

  /**
   * Sets the color of the lines used to indicate the location of detected barcodes on the camera feed
   */
  setLocationLineColor(locationLineHexColor: string): void {
    const uiColor = this.hexToUIColor(locationLineHexColor);
    this.bkdView.config.locationLineColor = uiColor;
  }

  /**
   * Sets the color of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed
   */
  setRoiLineColor(roiLineHexColor: string): void {
    const uiColor = this.hexToUIColor(roiLineHexColor);
    this.bkdView.config.roiLineColor = uiColor;
  }

  /**
   * Sets the width of the lines outlining the Region of Interest (ROI) for barcode scanning on the camera feed
   */
  setRoiLineWidth(roiLineWidth: number): void {
    this.bkdView.config.roiLineWidth = roiLineWidth;
  }

  /**
   * Sets the background color of the overlay within the Region of Interest (ROI) for barcode scanning on the camera feed
   */
  setRoiOverlayBackgroundColor(roiLineHexColor: string): void {
    const uiColor = this.hexToUIColor(roiLineHexColor);
    this.bkdView.config.roiOverlayBackgroundColor = uiColor;
  }

  /**
   * Enables or disables the automatic closing of the scanning session upon detecting a barcode result
   */
  setCloseSessionOnResultEnabled(enabled: boolean): void {
    this.bkdView.config.closeSessionOnResultEnabled = enabled;
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is successfully detected
   */
  setImageResultEnabled(enabled: boolean): void {
    this.bkdView.config.imageResultEnabled = enabled;
  }

  /**
   * Enables or disables the inclusion of barcode location information within the image data result
   */
  setLocationInImageResultEnabled(enabled: boolean): void {
    this.bkdView.config.locationInImageResultEnabled = enabled;
  }

  /**
   * Enables or disables the display of barcode location information on the camera preview
   */
  setLocationInPreviewEnabled(enabled: boolean): void {
    this.bkdView.config.locationInPreviewEnabled = enabled;
  }

  /**
   * Enables or disables the pinch-to-zoom feature for adjusting the zoom level during barcode scanning
   */
  setPinchToZoomEnabled(enabled: boolean): void {
    this.bkdView.config.pinchToZoomEnabled = enabled;
  }

  /**
   * Sets the visibility of the Region of Interest (ROI) on the camera preview
   */
  setRegionOfInterestVisible(enabled: boolean): void {
    this.bkdView.config.regionOfInterestVisible = enabled;
  }

  setIdDocumentMasterChecksumEnabled(enabled: boolean): void {
    if (enabled) {
      this.bkdView.config.decoderConfig.idDocument.masterChecksum = 1
    } else {
      this.bkdView.config.decoderConfig.idDocument.masterChecksum = 0
    }
  }

  isIdDocumentMasterChecksumEnabled(): boolean {
    return this.bkdView.config.decoderConfig.idDocument.masterChecksum === 1
  }

  /**
   * Defines the Region of Interest (ROI) on the camera preview for barcode scanning, specifying an area where the application focuses on detecting barcodes
   */
  setRegionOfInterest(
    left: number,
    top: number,
    width: number,
    height: number
  ): void {
    const rect = {
      origin: { x: left, y: top },
      size: { width: width, height: height },
    };

    this.bkdView.config.setRegionOfInterestError(rect);
  }

  /**
   * Enables or disables the audible beep sound upon successfully decoding a barcode
   */
  setBeepOnSuccessEnabled(enabled: boolean): void {
    this.bkdView.config.beepOnSuccessEnabled = enabled;
  }

  /**
   * Enables or disables the device vibration upon successfully decoding a barcode.
   */
  setVibrateOnSuccessEnabled(enabled: boolean): void {
    this.bkdView.config.vibrateOnSuccessEnabled = enabled;
  }

  /**
   * Retrieves the character set used for encoding barcode data
   */
  getEncodingCharacterSet(): any {
    return this.bkdView.config.decoderConfig.encodingCharacterSet;
  }

  /**
   * Retrieves the current decoding speed setting for barcode scanning
   */
  getDecodingSpeed(): any {
    return this.bkdView.config.decoderConfig.decodingSpeed;
  }

  /**
   * Retrieves the formatting type used for presenting decoded barcode data.
   */
  getFormattingType(): any {
    return this.bkdView.config.decoderConfig.formatting;
  }

  /**
   * Sets the width of the lines indicating the location of detected barcodes on the camera feed
   */
  setLocationLineWidth(width: number): void {
    this.bkdView.config.locationLineWidth = width;
  }

  /**
   * Retrieves the current width setting for the lines indicating the location of detected barcodes on the camera feed
   */
  getLocationLineWidth(): any {
    return this.bkdView.config.locationLineWidth;
  }

  /**
   * Retrieves the hexadecimal color code representing the line color of the Region of Interest (ROI) on the camera preview
   */
  getRoiLineColorHex(): any {
    return this.bkdView.config.roiLineColor;
  }

  /**
   * Retrieves the current width setting for the lines outlining the Region of Interest (ROI) on the camera preview
   */
  getRoiLineWidth(): any {
    return this.bkdView.config.roiLineWidth;
  }

  /**
   * Retrieves the hexadecimal color code representing the background color of the overlay within the Region of Interest (ROI) on the camera preview
   */
  getRoiOverlayBackgroundColorHex(): any {
    return this.bkdView.config.roiOverlayBackgroundColor;
  }

  /**
   * Enables or disables the automatic closing of the scanning session upon detecting a barcode result
   */
  isCloseSessionOnResultEnabled(): any {
    return this.bkdView.config.closeSessionOnResultEnabled;
  }

  /**
   * Enables or disables the capturing and processing of image data when a barcode is successfully detected
   */
  isImageResultEnabled(): any {
    return this.bkdView.config.imageResultEnabled;
  }

  /**
   * Enables or disables the inclusion of barcode location information within the image data result
   */
  isLocationInImageResultEnabled(): any {
    return this.bkdView.config.locationInImageResultEnabled;
  }

    getPowerSavingMode(): number {
    return this.bkdView.config.powerSavingMode;
  }

    setPowerSavingMode(mode: number): void {
    this.bkdView.config.powerSavingMode = mode;
  }

  /**
   * Retrieves the region of interest (ROI)
   */
  getRegionOfInterest(): any {
    return this.bkdView.config.getRegionOfInterest;
  }

  /**
   * Retrieves the threads limit
   */
  getThreadsLimit(): any {
    return this.bkdView.config.getThreadsLimit();
  }

  /**
   * Sets the threads limit
   */
  setThreadsLimit(threadsLimit: number): void {
    this.bkdView.config.setThreadsLimitError(threadsLimit);
  }

  /**
   * Checks if location in preview is enabled
   */
  isLocationInPreviewEnabled(): any {
    return this.bkdView.config.locationInPreviewEnabled;
  }

  /**
   * Checks if pinch to zoom is enabled
   */
  isPinchToZoomEnabled(): any {
    return this.bkdView.config.pinchToZoomEnabled;
  }

  /**
   * Checks if the region of interest (ROI) is visible
   */
  isRegionOfInterestVisible(): any {
    return this.bkdView.config.regionOfInterestVisible;
  }

  /**
   * Retrieves the value indicating whether a beep sound is played on successful barcode scanning
   */
  isBeepOnSuccessEnabled(): any {
    return this.bkdView.config.beepOnSuccessEnabled;
  }

  /**
   * Retrieves the value indicating whether vibration is enabled on successful barcode scanning
   */
  isVibrateOnSuccessEnabled(): any {
    return this.bkdView.config.vibrateOnSuccessEnabled;
  }

  /**
   * Retrieves the version of the Barkoder library
   */
  getVersion(): any {
    return iBarkoder.GetVersion();
  }

  /**
   * Retrieves the version of the native barcode decoding library
   */
  getLibVersion(): any {
    return iBarkoder.GetLibVersion();
  }

  /**
   * Retrieves the MSI checksum type
   */
  getMsiCheckSumType(): any {
    return this.bkdView.config.decoderConfig.msi.checksum;
  }

  /**
   * Retrieves the checksum type for Code 39 barcodes
   */
  getCode39CheckSumType(): any {
    return this.bkdView.config.decoderConfig.code39.checksum;
  }

  /**
   * Retrieves the Code11 checksum type
   */
  getCode11CheckSumType(): any {
    return this.bkdView.config.decoderConfig.code11.checksum;
  }

  /**
   * Sets the resolution for barcode scanning
   */
  setBarkoderResolution(
    barkoderResolution: BarkoderConstants.BarkoderResolution
  ): void {
    if (barkoderResolution === BarkoderConstants.BarkoderResolution.HD) {
      this.bkdView.config.barkoderResolution = 0;
    } else if (
      barkoderResolution === BarkoderConstants.BarkoderResolution.FHD
    ) {
      this.bkdView.config.barkoderResolution = 1;
    }
    else if (
      barkoderResolution === BarkoderConstants.BarkoderResolution.UHD
    ) {
      this.bkdView.config.barkoderResolution = 2;
    }
  }

  /**
   * Retrieves the resolution for barcode scanning
   */
  getBarkoderResolution(): any {
    return this.bkdView.config.barkoderResolution;
  }

  /**
   * Sets the encoding character set for barcode scanning
   */
  setEncodingCharacterSet(encodingCharacterSet: any): void {
    this.bkdView.config.encodingCharacterSet = encodingCharacterSet;
  }

  /**
   * Sets the decoding speed for barcode scanning
   */
  setDecodingSpeed(decodingSpeed: BarkoderConstants.DecodingSpeed): void {
    if (decodingSpeed == BarkoderConstants.DecodingSpeed.Fast) {
      this.bkdView.config.decoderConfig.decodingSpeed = 0;
    } else if (decodingSpeed == BarkoderConstants.DecodingSpeed.Normal) {
      this.bkdView.config.decoderConfig.decodingSpeed = 1;
    } else if (decodingSpeed == BarkoderConstants.DecodingSpeed.Slow) {
      this.bkdView.config.decoderConfig.decodingSpeed = 2;
    } else if (decodingSpeed == BarkoderConstants.DecodingSpeed.Rigorous) {
      this.bkdView.config.decoderConfig.decodingSpeed = 3;
    }
  }

  /**
   * Sets the formatting type for barcode scanning
   */
  setFormattingType(formattingType: BarkoderConstants.FormattingType): void {
    switch (formattingType) {
      case BarkoderConstants.FormattingType.Disabled:
        this.bkdView.config.decoderConfig.formatting = 0;
        break;
      case BarkoderConstants.FormattingType.Automatic:
        this.bkdView.config.decoderConfig.formatting = 1;
        break;
      case BarkoderConstants.FormattingType.GS1:
        this.bkdView.config.decoderConfig.formatting = 2;
        break;
      case BarkoderConstants.FormattingType.AAMVA:
        this.bkdView.config.decoderConfig.formatting = 3;
        break;
      case BarkoderConstants.FormattingType.SADL:
        this.bkdView.config.decoderConfig.formatting = 4;
          break;
      case BarkoderConstants.FormattingType.BCBP:
        this.bkdView.config.decoderConfig.formatting = 5;
          break;
    }
  }

  /**
   * Sets the MSI checksum type
   */
  setMsiCheckSumType(msiCheckSumType: BarkoderConstants.MsiChecksumType) {
    switch (msiCheckSumType) {
      case BarkoderConstants.MsiChecksumType.Disabled:
        this.bkdView.config.decoderConfig.msi.checksum = 0;
        break;
      case BarkoderConstants.MsiChecksumType.Mod10:
        this.bkdView.config.decoderConfig.msi.checksum = 1;
        break;
      case BarkoderConstants.MsiChecksumType.Mod11:
        this.bkdView.config.decoderConfig.msi.checksum = 2;
        break;
      case BarkoderConstants.MsiChecksumType.Mod1010:
        this.bkdView.config.decoderConfig.msi.checksum = 3;
        break;
      case BarkoderConstants.MsiChecksumType.Mod1110:
        this.bkdView.config.decoderConfig.msi.checksum = 4;
        break;
      case BarkoderConstants.MsiChecksumType.Mod11IBM:
        this.bkdView.config.decoderConfig.msi.checksum = 5;
        break;
      case BarkoderConstants.MsiChecksumType.Mod1110IBM:
        this.bkdView.config.decoderConfig.msi.checksum = 6;
        break;
    }
  }

  /**
   * Sets the Code39 checksum type
   */
  setCode39CheckSumType(
    standardCheckSumType: BarkoderConstants.Code39ChecksumType
  ) {
    switch (standardCheckSumType) {
      case BarkoderConstants.Code39ChecksumType.Disabled:
        this.bkdView.config.decoderConfig.code39.checksum = 0;
        break;
      case BarkoderConstants.Code39ChecksumType.Enabled:
        this.bkdView.config.decoderConfig.code39.checksum = 1;
        break;
    }
  }

  /**
   * Sets the Code11 checksum type
   */
  setCode11CheckSumType(
    code11CheckSumType: BarkoderConstants.Code11ChecksumType
  ) {
    switch (code11CheckSumType) {
      case BarkoderConstants.Code11ChecksumType.Disabled:
        this.bkdView.config.decoderConfig.code11.checksum = 0;
        break;
      case BarkoderConstants.Code11ChecksumType.Single:
        this.bkdView.config.decoderConfig.code11.checksum = 1;
        break;
      case BarkoderConstants.Code11ChecksumType.Double:
        this.bkdView.config.decoderConfig.code11.checksum = 2;
        break;
    }
  }

  /**
   * Checks if a specific barcode type is enabled
   */
  isBarcodeTypeEnabled(decoder: BarkoderConstants.DecoderType): any {
    switch (decoder) {
      case BarkoderConstants.DecoderType.Aztec:
        return this.bkdView.config.decoderConfig.aztec.enabled;
      case BarkoderConstants.DecoderType.AztecCompact:
        return this.bkdView.config.decoderConfig.aztecCompact.enabled;
      case BarkoderConstants.DecoderType.QR:
        return this.bkdView.config.decoderConfig.qr.enabled;
      case BarkoderConstants.DecoderType.QRMicro:
        return this.bkdView.config.decoderConfig.qrMicro.enabled;
      case BarkoderConstants.DecoderType.Code128:
        return this.bkdView.config.decoderConfig.code128.enabled;
      case BarkoderConstants.DecoderType.Code93:
        return this.bkdView.config.decoderConfig.code93.enabled;
      case BarkoderConstants.DecoderType.Code39:
        return this.bkdView.config.decoderConfig.code39.enabled;
      case BarkoderConstants.DecoderType.Telepen:
        return this.bkdView.config.decoderConfig.telepen.enabled;
      case BarkoderConstants.DecoderType.Code11:
        return this.bkdView.config.decoderConfig.code11.enabled;
      case BarkoderConstants.DecoderType.Msi:
        return this.bkdView.config.decoderConfig.msi.enabled;
      case BarkoderConstants.DecoderType.UpcA:
        return this.bkdView.config.decoderConfig.upcA.enabled;
      case BarkoderConstants.DecoderType.UpcE:
        return this.bkdView.config.decoderConfig.upcE.enabled;
      case BarkoderConstants.DecoderType.UpcE1:
        return this.bkdView.config.decoderConfig.upcE1.enabled;
      case BarkoderConstants.DecoderType.Ean13:
        return this.bkdView.config.decoderConfig.ean13.enabled;
      case BarkoderConstants.DecoderType.Ean8:
        return this.bkdView.config.decoderConfig.ean8.enabled;
      case BarkoderConstants.DecoderType.PDF417:
        return this.bkdView.config.decoderConfig.PDF417.enabled;
      case BarkoderConstants.DecoderType.PDF417Micro:
        return this.bkdView.config.decoderConfig.PDF417Micro.enabled;
      case BarkoderConstants.DecoderType.Datamatrix:
        return this.bkdView.config.decoderConfig.datamatrix.enabled;
      case BarkoderConstants.DecoderType.Code25:
        return this.bkdView.config.decoderConfig.code25.enabled;
      case BarkoderConstants.DecoderType.Interleaved25:
        return this.bkdView.config.decoderConfig.interleaved25.enabled;
      case BarkoderConstants.DecoderType.ITF14:
        return this.bkdView.config.decoderConfig.itf14.enabled;
      case BarkoderConstants.DecoderType.IATA25:
        return this.bkdView.config.decoderConfig.iata25.enabled;
      case BarkoderConstants.DecoderType.Matrix25:
        return this.bkdView.config.decoderConfig.matrix25.enabled;
      case BarkoderConstants.DecoderType.Datalogic25:
        return this.bkdView.config.decoderConfig.datalogic25.enabled;
      case BarkoderConstants.DecoderType.COOP25:
        return this.bkdView.config.decoderConfig.coop25.enabled;
      case BarkoderConstants.DecoderType.Dotcode:
        return this.bkdView.config.decoderConfig.dotcode.enabled;
      case BarkoderConstants.DecoderType.IDDocument:
        return this.bkdView.config.decoderConfig.idDocument.enabled;
      case BarkoderConstants.DecoderType.DatabarLimited:
        return this.bkdView.config.decoderConfig.databarLimited.enabled;
      case BarkoderConstants.DecoderType.DatabarExpanded:
        return this.bkdView.config.decoderConfig.databarExpanded.enabled;
      case BarkoderConstants.DecoderType.Databar14:
        return this.bkdView.config.decoderConfig.databar14.enabled;
      case BarkoderConstants.DecoderType.PostalIMB:
        return this.bkdView.config.decoderConfig.postalIMB.enabled;
      case BarkoderConstants.DecoderType.Planet:
        return this.bkdView.config.decoderConfig.planet.enabled;
      case BarkoderConstants.DecoderType.Postnet:
        return this.bkdView.config.decoderConfig.postnet.enabled;
      case BarkoderConstants.DecoderType.AustralianPost:
        return this.bkdView.config.decoderConfig.australianPost.enabled;
      case BarkoderConstants.DecoderType.RoyalMail:
        return this.bkdView.config.decoderConfig.royalMail.enabled;
      case BarkoderConstants.DecoderType.KIX:
        return this.bkdView.config.decoderConfig.kix.enabled;
      case BarkoderConstants.DecoderType.JapanesePost:
        return this.bkdView.config.decoderConfig.japanesePost.enabled;
      case BarkoderConstants.DecoderType.MaxiCode:
        return this.bkdView.config.decoderConfig.maxiCode.enabled;
      case BarkoderConstants.DecoderType.OCRText:
        return this.bkdView.config.decoderConfig.ocrText.enabled;
      case BarkoderConstants.DecoderType.Codabar:
        return this.bkdView.config.decoderConfig.codabar.enabled;
      case BarkoderConstants.DecoderType.Code32:
        return this.bkdView.config.decoderConfig.code32.enabled;
      case BarkoderConstants.DecoderType.RMQR:
        return this.bkdView.config.decoderConfig.rmqr.enabled;
      case BarkoderConstants.DecoderType.Pharmacode:
        return this.bkdView.config.decoderConfig.pharmacode.enabled;
      case BarkoderConstants.DecoderType.PharmacodeTwoTrack:
        return this.bkdView.config.decoderConfig.pharmacodeTwoTrack.enabled;
      case BarkoderConstants.DecoderType.UPU4State:
        return this.bkdView.config.decoderConfig.upu4State.enabled;
      case BarkoderConstants.DecoderType.CanadaPost:
        return this.bkdView.config.decoderConfig.canadaPost.enabled;
      case BarkoderConstants.DecoderType.HanXin:
        return this.bkdView.config.decoderConfig.hanXin.enabled;
      case BarkoderConstants.DecoderType.Mailmark:
        return this.bkdView.config.decoderConfig.mailmark.enabled;
      case BarkoderConstants.DecoderType.CEPNet:
        return this.bkdView.config.decoderConfig.cepnet.enabled;
      default:
        return false;
    }
  }

  getSadlImageFromExtra(extra: any): ImageSource | null {
    if (!extra) {
      return null;
    }

    try {
      const uiImage = BarkoderHelper.sadlImage(extra);

      if (!uiImage) {
        return null;
      }

      const imageSource = new ImageSource();
      imageSource.setNativeSource(uiImage); // ✅ assign UIImage directly
      return imageSource;

    } catch (e) {
      console.error('iOS SADL image failed:', e);
      return null;
    }
  }

  /**
   * Sets whether a specific barcode type is enabled
   */
  setBarcodeTypeEnabled(decoders: BarkoderConstants.DecoderType[]): void {
    this.bkdView.config.decoderConfig.aztec.enabled = false;
    this.bkdView.config.decoderConfig.aztecCompact.enabled = false;
    this.bkdView.config.decoderConfig.qr.enabled = false;
    this.bkdView.config.decoderConfig.qrMicro.enabled = false;
    this.bkdView.config.decoderConfig.code128.enabled = false;
    this.bkdView.config.decoderConfig.code93.enabled = false;
    this.bkdView.config.decoderConfig.code39.enabled = false;
    this.bkdView.config.decoderConfig.telepen.enabled = false;
    this.bkdView.config.decoderConfig.code11.enabled = false;
    this.bkdView.config.decoderConfig.codabar.enabled = false;
    this.bkdView.config.decoderConfig.msi.enabled = false;
    this.bkdView.config.decoderConfig.upcA.enabled = false;
    this.bkdView.config.decoderConfig.upcE.enabled = false;
    this.bkdView.config.decoderConfig.upcE1.enabled = false;
    this.bkdView.config.decoderConfig.ean13.enabled = false;
    this.bkdView.config.decoderConfig.ean8.enabled = false;
    this.bkdView.config.decoderConfig.PDF417.enabled = false;
    this.bkdView.config.decoderConfig.PDF417Micro.enabled = false;
    this.bkdView.config.decoderConfig.datamatrix.enabled = false;
    this.bkdView.config.decoderConfig.code25.enabled = false;
    this.bkdView.config.decoderConfig.interleaved25.enabled = false;
    this.bkdView.config.decoderConfig.itf14.enabled = false;
    this.bkdView.config.decoderConfig.iata25.enabled = false;
    this.bkdView.config.decoderConfig.matrix25.enabled = false;
    this.bkdView.config.decoderConfig.datalogic25.enabled = false;
    this.bkdView.config.decoderConfig.coop25.enabled = false;
    this.bkdView.config.decoderConfig.dotcode.enabled = false;
    this.bkdView.config.decoderConfig.code32.enabled = false;
    this.bkdView.config.decoderConfig.idDocument.enabled = false;
    this.bkdView.config.decoderConfig.databar14.enabled = false;
    this.bkdView.config.decoderConfig.databarLimited.enabled = false;
    this.bkdView.config.decoderConfig.databarExpanded.enabled = false;
    this.bkdView.config.decoderConfig.postalIMB.enabled = false;
    this.bkdView.config.decoderConfig.planet.enabled = false;
    this.bkdView.config.decoderConfig.postnet.enabled = false;
    this.bkdView.config.decoderConfig.australianPost.enabled = false;
    this.bkdView.config.decoderConfig.royalMail.enabled = false;
    this.bkdView.config.decoderConfig.kix.enabled = false;
    this.bkdView.config.decoderConfig.japanesePost.enabled = false;
    this.bkdView.config.decoderConfig.maxiCode.enabled = false;
    this.bkdView.config.decoderConfig.ocrText.enabled = false;
    this.bkdView.config.decoderConfig.rmqr.enabled = false;
    this.bkdView.config.decoderConfig.pharmacode.enabled = false;
    this.bkdView.config.decoderConfig.pharmacodeTwoTrack.enabled = false;
    this.bkdView.config.decoderConfig.upu4State.enabled = false;
    this.bkdView.config.decoderConfig.canadaPost.enabled = false;
    this.bkdView.config.decoderConfig.hanXin.enabled = false;
    this.bkdView.config.decoderConfig.mailmark.enabled = false;
    this.bkdView.config.decoderConfig.cepnet.enabled = false;
    decoders.forEach((dt: BarkoderConstants.DecoderType) => {
      switch (dt) {
        case BarkoderConstants.DecoderType.Aztec:
          this.bkdView.config.decoderConfig.aztec.enabled = true;
          break;
        case BarkoderConstants.DecoderType.AztecCompact:
          this.bkdView.config.decoderConfig.aztecCompact.enabled = true;
          break;
        case BarkoderConstants.DecoderType.QR:
          this.bkdView.config.decoderConfig.qr.enabled = true;
          break;
        case BarkoderConstants.DecoderType.QRMicro:
          this.bkdView.config.decoderConfig.qrMicro.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code128:
          this.bkdView.config.decoderConfig.code128.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code93:
          this.bkdView.config.decoderConfig.code93.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code39:
          this.bkdView.config.decoderConfig.code39.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Telepen:
          this.bkdView.config.decoderConfig.telepen.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code11:
          this.bkdView.config.decoderConfig.code11.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Msi:
          this.bkdView.config.decoderConfig.msi.enabled = true;
          break;
        case BarkoderConstants.DecoderType.UpcA:
          this.bkdView.config.decoderConfig.upcA.enabled = true;
          break;
        case BarkoderConstants.DecoderType.UpcE:
          this.bkdView.config.decoderConfig.upcE.enabled = true;
          break;
        case BarkoderConstants.DecoderType.UpcE1:
          this.bkdView.config.decoderConfig.upcE1.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Ean13:
          this.bkdView.config.decoderConfig.ean13.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Ean8:
          this.bkdView.config.decoderConfig.ean8.enabled = true;
          break;
        case BarkoderConstants.DecoderType.PDF417:
          this.bkdView.config.decoderConfig.PDF417.enabled = true;
          break;
        case BarkoderConstants.DecoderType.PDF417Micro:
          this.bkdView.config.decoderConfig.PDF417Micro.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Datamatrix:
          this.bkdView.config.decoderConfig.datamatrix.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code25:
          this.bkdView.config.decoderConfig.code25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Interleaved25:
          this.bkdView.config.decoderConfig.interleaved25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.ITF14:
          this.bkdView.config.decoderConfig.itf14.enabled = true;
          break;
        case BarkoderConstants.DecoderType.IATA25:
          this.bkdView.config.decoderConfig.iata25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Matrix25:
          this.bkdView.config.decoderConfig.matrix25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Datalogic25:
          this.bkdView.config.decoderConfig.datalogic25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.COOP25:
          this.bkdView.config.decoderConfig.coop25.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Dotcode:
          this.bkdView.config.decoderConfig.dotcode.enabled = true;
          break;
        case BarkoderConstants.DecoderType.IDDocument:
          this.bkdView.config.decoderConfig.idDocument.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Codabar:
          this.bkdView.config.decoderConfig.codabar.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Databar14:
          this.bkdView.config.decoderConfig.databar14.enabled = true;
          break;
        case BarkoderConstants.DecoderType.DatabarExpanded:
          this.bkdView.config.decoderConfig.databarExpanded.enabled = true;
          break;
        case BarkoderConstants.DecoderType.DatabarLimited:
          this.bkdView.config.decoderConfig.databarLimited.enabled = true;
          break;
        case BarkoderConstants.DecoderType.PostalIMB:
          this.bkdView.config.decoderConfig.postalIMB.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Planet:
          this.bkdView.config.decoderConfig.planet.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Postnet:
          this.bkdView.config.decoderConfig.postnet.enabled = true;
          break;
        case BarkoderConstants.DecoderType.AustralianPost:
          this.bkdView.config.decoderConfig.australianPost.enabled = true;
          break;
        case BarkoderConstants.DecoderType.RoyalMail:
          this.bkdView.config.decoderConfig.royalMail.enabled = true;
          break;
        case BarkoderConstants.DecoderType.KIX:
          this.bkdView.config.decoderConfig.kix.enabled = true;
          break;
        case BarkoderConstants.DecoderType.JapanesePost:
          this.bkdView.config.decoderConfig.japanesePost.enabled = true;
          break;
        case BarkoderConstants.DecoderType.MaxiCode:
          this.bkdView.config.decoderConfig.maxiCode.enabled = true;
            break;
        case BarkoderConstants.DecoderType.OCRText:
          this.bkdView.config.decoderConfig.ocrText.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Code32:
          this.bkdView.config.decoderConfig.code32.enabled = true;
          break;
        case BarkoderConstants.DecoderType.RMQR:
          this.bkdView.config.decoderConfig.rmqr.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Pharmacode:
          this.bkdView.config.decoderConfig.pharmacode.enabled = true;
          break;
        case BarkoderConstants.DecoderType.PharmacodeTwoTrack:
          this.bkdView.config.decoderConfig.pharmacodeTwoTrack.enabled = true;
          break;
        case BarkoderConstants.DecoderType.UPU4State:
          this.bkdView.config.decoderConfig.upu4State.enabled = true;
          break;
        case BarkoderConstants.DecoderType.CanadaPost:
          this.bkdView.config.decoderConfig.canadaPost.enabled = true;
          break;
        case BarkoderConstants.DecoderType.HanXin:
          this.bkdView.config.decoderConfig.hanXin.enabled = true;
          break;
        case BarkoderConstants.DecoderType.Mailmark:
          this.bkdView.config.decoderConfig.mailmark.enabled = true;
          break;
        case BarkoderConstants.DecoderType.CEPNet:
          this.bkdView.config.decoderConfig.cepnet.enabled = true;
          break;
        default:
          break;
      }
    });
  }

  getBarcodeTypeMaximumLenght(decoder: BarkoderConstants.DecoderType): any {
    switch (decoder) {
      case BarkoderConstants.DecoderType.Aztec:
        return this.bkdView.config.decoderConfig.aztec.maximumLength;
      case BarkoderConstants.DecoderType.AztecCompact:
        return this.bkdView.config.decoderConfig.aztecCompact.maximumLength;
      case BarkoderConstants.DecoderType.QR:
        return this.bkdView.config.decoderConfig.qr.maximumLength;
      case BarkoderConstants.DecoderType.QRMicro:
        return this.bkdView.config.decoderConfig.qrMicro.maximumLength;
      case BarkoderConstants.DecoderType.Code128:
        return this.bkdView.config.decoderConfig.code128.maximumLength;
      case BarkoderConstants.DecoderType.Code93:
        return this.bkdView.config.decoderConfig.code93.maximumLength;
      case BarkoderConstants.DecoderType.Code39:
        return this.bkdView.config.decoderConfig.code39.maximumLength;
      case BarkoderConstants.DecoderType.Telepen:
        return this.bkdView.config.decoderConfig.telepen.maximumLength;
      case BarkoderConstants.DecoderType.Code11:
        return this.bkdView.config.decoderConfig.code11.maximumLength;
      case BarkoderConstants.DecoderType.Msi:
        return this.bkdView.config.decoderConfig.msi.maximumLength;
      case BarkoderConstants.DecoderType.UpcA:
        return this.bkdView.config.decoderConfig.upcA.maximumLength;
      case BarkoderConstants.DecoderType.UpcE:
        return this.bkdView.config.decoderConfig.upcE.maximumLength;
      case BarkoderConstants.DecoderType.UpcE1:
        return this.bkdView.config.decoderConfig.upcE1.maximumLength;
      case BarkoderConstants.DecoderType.Ean13:
        return this.bkdView.config.decoderConfig.ean13.maximumLength;
      case BarkoderConstants.DecoderType.Ean8:
        return this.bkdView.config.decoderConfig.ean8.maximumLength;
      case BarkoderConstants.DecoderType.PDF417:
        return this.bkdView.config.decoderConfig.PDF417.maximumLength;
      case BarkoderConstants.DecoderType.PDF417Micro:
        return this.bkdView.config.decoderConfig.PDF417Micro.maximumLength;
      case BarkoderConstants.DecoderType.Datamatrix:
        return this.bkdView.config.decoderConfig.datamatrix.maximumLength;
      case BarkoderConstants.DecoderType.Code25:
        return this.bkdView.config.decoderConfig.code25.maximumLength;
      case BarkoderConstants.DecoderType.Interleaved25:
        return this.bkdView.config.decoderConfig.interleaved25.maximumLength;
      case BarkoderConstants.DecoderType.ITF14:
        return this.bkdView.config.decoderConfig.itf14.maximumLength;
      case BarkoderConstants.DecoderType.IATA25:
        return this.bkdView.config.decoderConfig.iata25.maximumLength;
      case BarkoderConstants.DecoderType.Matrix25:
        return this.bkdView.config.decoderConfig.matrix25.maximumLength;
      case BarkoderConstants.DecoderType.Datalogic25:
        return this.bkdView.config.decoderConfig.datalogic25.maximumLength;
      case BarkoderConstants.DecoderType.COOP25:
        return this.bkdView.config.decoderConfig.coop25.maximumLength;
      case BarkoderConstants.DecoderType.Dotcode:
        return this.bkdView.config.decoderConfig.dotcode.maximumLength;
      case BarkoderConstants.DecoderType.Codabar:
        return this.bkdView.config.decoderConfig.codabar.maximumLength;
      case BarkoderConstants.DecoderType.Pharmacode:
        return this.bkdView.config.decoderConfig.pharmacode.maximumLength;
      case BarkoderConstants.DecoderType.PharmacodeTwoTrack:
        return this.bkdView.config.decoderConfig.pharmacodeTwoTrack.maximumLength;
      default:
        return null;
    }
  }

  getBarcodeTypeMinimumLenght(decoder: BarkoderConstants.DecoderType): any {
    switch (decoder) {
      case BarkoderConstants.DecoderType.Aztec:
        return this.bkdView.config.decoderConfig.aztec.minimumLength;
      case BarkoderConstants.DecoderType.AztecCompact:
        return this.bkdView.config.decoderConfig.aztecCompact.minimumLength;
      case BarkoderConstants.DecoderType.QR:
        return this.bkdView.config.decoderConfig.qr.minimumLength;
      case BarkoderConstants.DecoderType.QRMicro:
        return this.bkdView.config.decoderConfig.qrMicro.minimumLength;
      case BarkoderConstants.DecoderType.Code128:
        return this.bkdView.config.decoderConfig.code128.minimumLength;
      case BarkoderConstants.DecoderType.Code93:
        return this.bkdView.config.decoderConfig.code93.minimumLength;
      case BarkoderConstants.DecoderType.Code39:
        return this.bkdView.config.decoderConfig.code39.minimumLength;
      case BarkoderConstants.DecoderType.Telepen:
        return this.bkdView.config.decoderConfig.telepen.minimumLength;
      case BarkoderConstants.DecoderType.Code11:
        return this.bkdView.config.decoderConfig.code11.minimumLength;
      case BarkoderConstants.DecoderType.Msi:
        return this.bkdView.config.decoderConfig.msi.minimumLength;
      case BarkoderConstants.DecoderType.UpcA:
        return this.bkdView.config.decoderConfig.upcA.minimumLength;
      case BarkoderConstants.DecoderType.UpcE:
        return this.bkdView.config.decoderConfig.upcE.minimumLength;
      case BarkoderConstants.DecoderType.UpcE1:
        return this.bkdView.config.decoderConfig.upcE1.minimumLength;
      case BarkoderConstants.DecoderType.Ean13:
        return this.bkdView.config.decoderConfig.ean13.minimumLength;
      case BarkoderConstants.DecoderType.Ean8:
        return this.bkdView.config.decoderConfig.ean8.minimumLength;
      case BarkoderConstants.DecoderType.PDF417:
        return this.bkdView.config.decoderConfig.PDF417.minimumLength;
      case BarkoderConstants.DecoderType.PDF417Micro:
        return this.bkdView.config.decoderConfig.PDF417Micro.minimumLength;
      case BarkoderConstants.DecoderType.Datamatrix:
        return this.bkdView.config.decoderConfig.datamatrix.minimumLength;
      case BarkoderConstants.DecoderType.Code25:
        return this.bkdView.config.decoderConfig.code25.minimumLength;
      case BarkoderConstants.DecoderType.Interleaved25:
        return this.bkdView.config.decoderConfig.interleaved25.minimumLength;
      case BarkoderConstants.DecoderType.ITF14:
        return this.bkdView.config.decoderConfig.itf14.minimumLength;
      case BarkoderConstants.DecoderType.IATA25:
        return this.bkdView.config.decoderConfig.iata25.minimumLength;
      case BarkoderConstants.DecoderType.Matrix25:
        return this.bkdView.config.decoderConfig.matrix25.minimumLength;
      case BarkoderConstants.DecoderType.Datalogic25:
        return this.bkdView.config.decoderConfig.datalogic25.minimumLength;
      case BarkoderConstants.DecoderType.COOP25:
        return this.bkdView.config.decoderConfig.coop25.minimumLength;
      case BarkoderConstants.DecoderType.Dotcode:
        return this.bkdView.config.decoderConfig.dotcode.minimumLength;
      case BarkoderConstants.DecoderType.Codabar:
        return this.bkdView.config.decoderConfig.codabar.minimumLength;
      case BarkoderConstants.DecoderType.Pharmacode:
        return this.bkdView.config.decoderConfig.pharmacode.minimumLength;
      case BarkoderConstants.DecoderType.PharmacodeTwoTrack:
        return this.bkdView.config.decoderConfig.pharmacodeTwoTrack.minimumLength;
      default:
        return null;
    }
  }

  /**
   * Sets the length range for the specified barcode type
   */
  setBarcodeTypeLengthRange(
    decoder: BarkoderConstants.DecoderType,
    minimumLength: number,
    maximumLength: number
  ) {
    switch (decoder) {
      case BarkoderConstants.DecoderType.Aztec:
        this.bkdView.config.decoderConfig.aztec.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.AztecCompact:
        this.bkdView.config.decoderConfig.aztecCompact.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.QR:
        this.bkdView.config.decoderConfig.qr.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.QRMicro:
        this.bkdView.config.decoderConfig.qrMicro.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Code128:
        this.bkdView.config.decoderConfig.code128.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Code93:
        this.bkdView.config.decoderConfig.code93.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Code39:
        this.bkdView.config.decoderConfig.code39.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Telepen:
        this.bkdView.config.decoderConfig.telepen.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Code11:
        this.bkdView.config.decoderConfig.code11.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Msi:
        this.bkdView.config.decoderConfig.msi.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.UpcA:
        this.bkdView.config.decoderConfig.upcA.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.UpcE:
        this.bkdView.config.decoderConfig.upcE.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.UpcE1:
        this.bkdView.config.decoderConfig.upcE1.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Ean13:
        this.bkdView.config.decoderConfig.ean13.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Ean8:
        this.bkdView.config.decoderConfig.ean8.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.PDF417:
        this.bkdView.config.decoderConfig.PDF417.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.PDF417Micro:
        this.bkdView.config.decoderConfig.PDF417Micro.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Datamatrix:
        this.bkdView.config.decoderConfig.datamatrix.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Code25:
        this.bkdView.config.decoderConfig.code25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Interleaved25:
        this.bkdView.config.decoderConfig.interleaved25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.ITF14:
        this.bkdView.config.decoderConfig.itf14.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.IATA25:
        this.bkdView.config.decoderConfig.iata25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Matrix25:
        this.bkdView.config.decoderConfig.matrix25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Datalogic25:
        this.bkdView.config.decoderConfig.datalogic25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.COOP25:
        this.bkdView.config.decoderConfig.coop25.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Dotcode:
        this.bkdView.config.decoderConfig.dotcode.setLengthRangeWithMinimumMaximum(
          minimumLength,
          maximumLength
        );
        break;
      case BarkoderConstants.DecoderType.Codabar:
        this.bkdView.config.decoderConfig.codabar.setLengthRangeWithMinimumMaximum(minimumLength, maximumLength);
        break;
      // the number of bars
      case BarkoderConstants.DecoderType.Pharmacode:
        this.bkdView.config.decoderConfig.pharmacode.setLengthRangeWithMinimumMaximum(minimumLength, maximumLength);
        break;
      case BarkoderConstants.DecoderType.PharmacodeTwoTrack:
        this.bkdView.config.decoderConfig.pharmacodeTwoTrack.setLengthRangeWithMinimumMaximum(minimumLength, maximumLength);
        break;
      default:
        break;
    }
  }

  /**
   * Sets the maximum number of results to be returned from barcode scanning
   */
  setMaximumResultsCount(maximumResultsCount: number): void {
    this.bkdView.config.decoderConfig.maximumResultsCount = maximumResultsCount;
  }

  /**
   * Sets the delay in milliseconds for considering duplicate barcodes during scanning
   */
  setDuplicatesDelayMs(duplicateDelayMs: number): void {
    this.bkdView.config.decoderConfig.duplicatesDelayMs = duplicateDelayMs;
  }

  /**
   * Time limit of one frame's decoding in milliseconds; 0 (default) = no limit. When it is up, the frame
   * returns what it has read so far. In AR mode setARDecodingTimeoutMs is used instead.
   */
  setDecodingTimeoutMs(decodingTimeoutMs: number): void {
    this.bkdView.config.decoderConfig.decodingTimeoutMs = decodingTimeoutMs;
  }

  /**
   * Sets the caching duration (in milliseconds) for multi-code results
   */
  setMulticodeCachingDuration(multicodeCachingDuration: number): void {
    this.bkdView.config.setMulticodeCachingDuration(multicodeCachingDuration);
  }

  /**
   * Sets whether multi-code caching is enabled
   */
  setMulticodeCachingEnabled(multiCodeCachingEnabled: boolean): void {
    this.bkdView.config.setMulticodeCachingEnabled(multiCodeCachingEnabled);
  }

  /**
   * Sets whether the Direct Part Marking (DPM) mode for Datamatrix barcodes is enabled.
   */
  setDatamatrixDpmModeEnabled(dpmModeEnabled: boolean): void {
    if (dpmModeEnabled) {
      this.bkdView.config.decoderConfig.datamatrix.dpmMode = 1;
    } else if (dpmModeEnabled == false) {
      this.bkdView.config.decoderConfig.datamatrix.dpmMode = 0;
    }
  }

  setQRDpmModeEnabled(dpmModeEnabled: boolean): void {
    if (dpmModeEnabled) {
      this.bkdView.config.decoderConfig.qr.dpmMode = 1;
    } else if (dpmModeEnabled == false) {
      this.bkdView.config.decoderConfig.qr.dpmMode = 0;
    }
  }

  setQrMultiPartMergeEnabled(enabled: boolean): void {
    this.bkdView.config.decoderConfig.qr.multiPartMerge = enabled;
  }

  setQRMicroDpmModeEnabled(dpmModeEnabled: boolean): void {
    if (dpmModeEnabled) {
      this.bkdView.config.decoderConfig.qrMicro.dpmMode = 1;
    } else if (dpmModeEnabled == false) {
      this.bkdView.config.decoderConfig.qrMicro.dpmMode = 0;
    }
  }

  isDatamatrixDpmModeEnabled(): any {
    return this.bkdView.config.decoderConfig.datamatrix.dpmMode;
  }

  isQRDpmModeEnabled(): any {
    return this.bkdView.config.decoderConfig.qr.dpmMode
  }

  isQrMultiPartMergeEnabled(): any {
    return this.bkdView.config.decoderConfig.qr.multiPartMerge;
  }

  isQRMicroDpmModeEnabled(): any {
    return this.bkdView.config.decoderConfig.qrMicro.dpmMode
  }

  /**
   * Retrieves the delay in milliseconds for considering duplicate barcodes during scanning
   */
  getDuplicatesDelayMs(): any {
    return this.bkdView.config.decoderConfig.duplicatesDelayMs;
  }

  getDecodingTimeoutMs(): any {
    return this.bkdView.config.decoderConfig.decodingTimeoutMs;
  }

  /**
   * Retrieves the maximum number of results to be returned from barcode scanning at once
   */
  getMaximumResultsCount(): any {
    return this.bkdView.config.decoderConfig.maximumResultsCount;
  }

  setARImageResultEnabled(enabled: boolean): void {
    this.bkdView.config.arConfig.imageResultEnabled = enabled
  }

  setARBarcodeThumbnailOnResultEnabled(enabled: boolean): void {
    this.bkdView.config.arConfig.barcodeThumbnailOnResult = enabled
  }

  isARImageResultEnabled(): any {
    return this.bkdView.config.arConfig.imageResultEnabled
  }

  isARBarcodeThumbnailOnResultEnabled(): any {
    return this.bkdView.config.arConfig.barcodeThumbnailOnResult
  }

  getCurrentZoomFactor(): any {
    return this.bkdView.getCurrentZoomFactor()
  }

  /**
   * Sets whether the deblurring feature for UPC/EAN barcodes is enabled
   */
  setUpcEanDeblurEnabled(enabled: boolean): void {
    this.bkdView.config.decoderConfig.upcEanDeblur = enabled;
  }

  /**
   * Sets whether the detection of misshaped 1D barcodes is enabled
   */
  setEnableMisshaped1DEnabled(enabled: boolean): void {
    this.bkdView.config.decoderConfig.enableMisshaped1D = enabled;
  }

  /**
   * Sets whether to enable barcode thumbnail on result
   */
  setBarcodeThumbnailOnResultEnabled(enabled: boolean): void {
    this.bkdView.config.barcodeThumbnailOnResult = enabled;
  }

  /**
   * Retrieve whether to enable barcode thumbnail on result
   */
  isBarcodeThumbnailOnResultEnabled(): any {
    return this.bkdView.config.barcodeThumbnailOnResult;
  }

  /**
   * Sets the threshold between duplicate scans
   */
  setThresholdBetweenDuplicatesScans(
    thresholdBetweenDuplicatesScans: number
  ): void {
    this.bkdView.config.thresholdBetweenDuplicatesScans = thresholdBetweenDuplicatesScans;
  }

  /**
   * Retrieves the threshold between duplicate scans
   */
  getThresholdBetweenDuplicatesScans(): any {
    return this.bkdView.config.thresholdBetweenDuplicatesScans;
  }

  /**
   * Retrieves whether multi-code caching is enabled
   */
  getMulticodeCachingEnabled(): any {
    return this.bkdView.config.getMulticodeCachingEnabled();
  }

  /**
   * Retrieves the caching duration (in milliseconds) for multi-code results
   */
  getMulticodeCachingDuration(): any {
    return this.bkdView.config.getMulticodeCachingDuration();
  }

  /**
   * Retrieves the value indicating whether deblurring is enabled for UPC/EAN barcodes
   */
  isUpcEanDeblurEnabled(): any {
    return this.bkdView.config.decoderConfig.upcEanDeblur;
  }

  /**
   * Checks if the detection of misshaped 1D barcodes is enabled
   */
  isMisshaped1DEnabled(): any {
    return this.bkdView.config.decoderConfig.enableMisshaped1D;
  }

  /**
   * Checks if VIN restrictions are enabled
   */
  isVINRestrictionsEnabled(): any {
    return this.bkdView.config.decoderConfig.enableVINRestrictions;
  }

  /**
   * Sets whether Vehicle Identification Number (VIN) restrictions are enabled
   */
  setEnableVINRestrictions(vinRestrictionsEnabled: boolean): void {
    this.bkdView.config.decoderConfig.enableVINRestrictions = vinRestrictionsEnabled;
  }

  isEnabledComposite(): any {
    return this.bkdView.config.decoderConfig.enableComposite;
  }

  /**
   * Sets whether Vehicle Identification Number (VIN) restrictions are enabled
   */
  setEnabledComposite(enableComposited: number): void {
    this.bkdView.config.decoderConfig.enableComposite = enableComposited;
  }

  setScanningIndicatorColor(scanningIndicatorColor: string): void {
    const uiColor = this.hexToUIColor(scanningIndicatorColor);
    this.bkdView.config.scanningIndicatorColor = uiColor;
  }

  getScanningIndicatorColorHex(): any {
    return this.bkdView.config.scanningIndicatorColor
  }

  setScanningIndicatorWidth(scanningIndicatorWidth: number): void {
    this.bkdView.config.scanningIndicatorWidth = scanningIndicatorWidth;
  }

  getScanningIndicatorWidth(): any {
    return this.bkdView.config.scanningIndicatorWidth
  }

  setScanningIndicatorAnimation(indicatorMode: number): void {
    this.bkdView.config.scanningIndicatorAnimation = indicatorMode;
  }

  getScanningIndicatorAnimation(): any {
    return this.bkdView.config.scanningIndicatorAnimation
  }

  setScanningIndicatorAlwaysVisible(enabled: boolean): void {
    this.bkdView.config.scanningIndicatorAlwaysVisible = enabled;
  }

  isScanningIndicatorAlwaysVisible(): any {
    return this.bkdView.config.scanningIndicatorAlwaysVisible;
  }

  setUPCEexpandToUPCA(enabled: boolean): void {
    this.bkdView.config.decoderConfig.upcE.expandToUPCA = enabled
  }

  setUPCE1expandToUPCA(enabled: boolean): void {
    this.bkdView.config.decoderConfig.upcE1.expandToUPCA = enabled
  }

  getUPCEexpandToUPCA(): any {
    return this.bkdView.config.decoderConfig.upcE.expandToUPCA;
  }

  getUPCE1expandToUPCA(): any {
    return this.bkdView.config.decoderConfig.upcE1.expandToUPCA;
  }

  setCustomOption(string: string, mode: number): void {
    this.bkdView.config.decoderConfig.setcustomOptionValue(string, mode)
  }

  getCustomOption(option: string): any {
    return this.bkdView.config.decoderConfig.getcustomOption(option);
  }

  // Global, as on Android (Config setcustomOptionGlobal), not only this view's decoder config
  setCustomOptionGlobal(string: string, mode: number): void {
    this._customOptionsGlobal[string] = mode;
    Config.setcustomOptionGlobalValue(string, mode);
  }

  // The last value given to setCustomOptionGlobal for this option (the SDK has no getter); null before that
  getCustomOptionGlobal(option: string): number | null {
    return option in this._customOptionsGlobal ? this._customOptionsGlobal[option] : null;
  }

  setLicenseKey(licenseKey: string): void {
    const config = new BarkoderConfig({
      licenseKey: licenseKey,
      licenseCheckHandler: (result: LicenseCheckResult) => {},
    });

    this.bkdView.config = config;
  }

  setDynamicExposure(number: number): void {
    this._dynamicExposure = number;
    this.bkdView.setDynamicExposure(number);
  }

  // The last value given to setDynamicExposure (the SDK has no getter); 0 before that
  getDynamicExposure(): number {
    return this._dynamicExposure;
  }

  setCentricFocusAndExposure(enabled : boolean) : void {
    this._centricFocusAndExposure = enabled;
    this.bkdView.setCentricFocusAndExposure(enabled);
  }

  // The last value given to setCentricFocusAndExposure (the SDK has no getter); false before that
  getCentricFocusAndExposure(): boolean {
    return this._centricFocusAndExposure;
  }

  setVideoStabilization(enabled: boolean): void {
    this._videoStabilization = enabled;
    this.bkdView.setVideoStabilization(enabled)
  }

  // The last value given to setVideoStabilization (the SDK has no getter); false before that
  getVideoStabilization(): boolean {
    return this._videoStabilization;
  }

  setCamera(cameraPosition: BarkoderConstants.BarkoderCameraPosition): void {
     if(cameraPosition == BarkoderConstants.BarkoderCameraPosition.Front) {
       this._cameraPosition = cameraPosition;
       this.bkdView.setCamera(BarkoderCameraPosition.FRONT);
        } else if (cameraPosition == BarkoderConstants.BarkoderCameraPosition.Back) {
       this._cameraPosition = cameraPosition;
       this.bkdView.setCamera(BarkoderCameraPosition.BACK);
        }
  }

  // The last camera given to setCamera (the SDK has no getter); Back before that
  getCamera(): BarkoderConstants.BarkoderCameraPosition {
    return this._cameraPosition;
  }

  selectVisibleBarcodes(): void {
    this.bkdView.selectVisibleBarcodes();
  }

  setARMode(arMode: BarkoderConstants.BarkoderARMode): void {
     if (arMode == BarkoderConstants.BarkoderARMode.OFF) {
       this.bkdView.config.arConfig.arMode = 0
     } else if (arMode == BarkoderConstants.BarkoderARMode.InteractiveDisabled) {
       this.bkdView.config.arConfig.arMode = 1
     } else if (arMode == BarkoderConstants.BarkoderARMode.InteractiveEnabled) {
       this.bkdView.config.arConfig.arMode = 2
     } else if (arMode == BarkoderConstants.BarkoderARMode.NonInteractive) {
       this.bkdView.config.arConfig.arMode = 3
     } else if (arMode == BarkoderConstants.BarkoderARMode.MatchFilter) {
       this.bkdView.config.arConfig.arMode = 4
     }
   }
 
  getARMode(): any {
     return this.bkdView.config.arConfig.arMode
   }
 
  setARLocationType(locationType: BarkoderConstants.BarkoderARLocationType): void {
     if (locationType == BarkoderConstants.BarkoderARLocationType.NONE) {
       this.bkdView.config.arConfig.locationType = 0
     } else if (locationType == BarkoderConstants.BarkoderARLocationType.TIGHT) {
       this.bkdView.config.arConfig.locationType = 1
     } else if (locationType == BarkoderConstants.BarkoderARLocationType.BOUNDINGBOX) {
       this.bkdView.config.arConfig.locationType = 2
     }
   }
 
  getARLocationType() : any {
     return this.bkdView.config.arConfig.locationType
   }
 
  setARHeaderShowMode(headerShowMode: BarkoderConstants.BarkoderARHeaderShowMode): void {
     if (headerShowMode == BarkoderConstants.BarkoderARHeaderShowMode.NEVER) {
       this.bkdView.config.arConfig.headerShowMode = 0
     } else if (headerShowMode == BarkoderConstants.BarkoderARHeaderShowMode.ALWAYS) {
       this.bkdView.config.arConfig.headerShowMode = 1
     } else if (headerShowMode == BarkoderConstants.BarkoderARHeaderShowMode.ONSELECTED) {
       this.bkdView.config.arConfig.headerShowMode = 2
     }
   }
 
  getARHeaderShowMode() : any {
     return this.bkdView.config.arConfig.headerShowMode
   }
 
  setAROverlayRefresh(overlayRefresh: BarkoderConstants.BarkoderAROverlayRefresh): void {
     if (overlayRefresh == BarkoderConstants.BarkoderAROverlayRefresh.SMOOTH) {
       this.bkdView.config.arConfig.overlayRefresh = 1;
     } else if (overlayRefresh == BarkoderConstants.BarkoderAROverlayRefresh.NORMAL) {
       this.bkdView.config.arConfig.overlayRefresh = 2;
     }
   }
 
  getAROverlayRefresh() : any {
     return this.bkdView.config.arConfig.overlayRefresh
   }
 
   setARNonSelectedLocationLineColor(locationLineColor: string): void {
     const locationColor = this.hexToUIColor(locationLineColor);
     this.bkdView.config.arConfig.nonSelectedLocationColor = locationColor;
   }
 
   getARNonSelectedLocationLineColor() : any {
     return this.bkdView.config.arConfig.nonSelectedLocationColor;
   }
 
   setARSelectedLocationLineColor(locationLineColor: string): void {
     const locationColor = this.hexToUIColor(locationLineColor);
     this.bkdView.config.arConfig.selectedLocationColor = locationColor;
   }
 
   getARSelectedLocationLineColor(): any {
     return this.bkdView.config.arConfig.selectedLocationColor;
   }
 
   setARHeaderMaxTextHeight(maxText : number) : void {
     this.bkdView.config.arConfig.headerMaxTextHeight = maxText;
   }
 
   getARHeaderMaxTextHeight() : any {
     return this.bkdView.config.arConfig.headerMaxTextHeight
   }
 
   setARHeaderMinTextHeight(minText: number): void {
     this.bkdView.config.arConfig.headerMinTextHeight = minText;
   }
 
   getARHeaderMinTextHeight(): any {
     return this.bkdView.config.arConfig.headerMinTextHeight
   }
 
   setARHeaderHeight(height: number) : void {
     this.bkdView.config.arConfig.headerHeight = height
   }
 
   getARHeaderHeight(): any {
     return this.bkdView.config.arConfig.headerHeight
   }
 
   setARHeaderVerticalTextMargin(margin : number) : void {
     this.bkdView.config.arConfig.headerVerticalTextMargin = margin
   }
 
   getARHeaderVerticalTextMargin(): void {
     return this.bkdView.config.arConfig.headerVerticalTextMargin
   }
 
   setARHeaderHorizontalTextMargin(margin: number): void {
     this.bkdView.config.arConfig.headerHorizontalTextMargin = margin
   }
 
   getARHeaderHorizontalTextMargin(): void {
     return this.bkdView.config.arConfig.headerHorizontalTextMargin
   }
 
   setARNonSelectedHeaderTextColor(locationLineColor: string): void {
     const locationColor = this.hexToUIColor(locationLineColor);
     this.bkdView.config.arConfig.headerTextColorNonSelected = locationColor;
   }
 
   getARNonSelectedHeaderTextColor() : any {
     return this.bkdView.config.arConfig.headerTextColorNonSelected
   }
 
   setARSelectedHeaderTextColor(locationLineColor: string): void {
     const locationColor = this.hexToUIColor(locationLineColor);
     this.bkdView.config.arConfig.headerTextColorSelected = locationColor
   }
 
   getARSelectedHeaderTextColor(): any {
     return this.bkdView.config.arConfig.headerTextColorSelected
   }
 
   setARDoubleTapToFreezeEnabled(enabled : boolean) : void {
     this.bkdView.config.arConfig.doubleTapToFreezeEnabled = enabled
   }
 
   getARDoubleTapToFreezeEnabled(): any {
     return this.bkdView.config.arConfig.doubleTapToFreezeEnabled
   }
 
   setResultDisappearanceDelayMs(ms : number) : void {
     this.bkdView.config.arConfig.resultDisappearanceDelayMs = ms
   }




  configureFlashButton(
    visible: boolean,
    position: number[], // [xDp, yDp]
    iconSize: number,
    tintColor: string | Color | null,
    backgroundColor: string | Color | null,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    flashOnIconBase64: string,
    flashOffIconBase64: string
  ): void {
    if (!this.bkdView) {
      return;
    }

    // ✅ Null-safe conversion of tintColor
    const nativeTintColor = tintColor != null
      ? (tintColor instanceof Color
        ? tintColor
        : new Color(tintColor as string)).ios
      : null;

    // ✅ Null-safe conversion of backgroundColor
    const nativeBackgroundColor = backgroundColor != null
      ? (backgroundColor instanceof Color
        ? backgroundColor
        : new Color(backgroundColor as string)).ios
      : null;

    // 2. Convert Position (JS number[] -> native CGPoint structure, wrapped in NSValue)
    const cgPoint: CGPoint = { x: position[0], y: position[1] };
    const nativePosition = NSValue.valueWithCGPoint(cgPoint);

    // 3. Convert Base64 Strings to native UIImage
    let nativeFlashOnImage: UIImage = null;
    let nativeFlashOffImage: UIImage = null;

    if (useCustomIcon) {
      nativeFlashOnImage = this.decodeBase64ToImage(flashOnIconBase64);
      nativeFlashOffImage = this.decodeBase64ToImage(flashOffIconBase64);
    }

    // 4. Call the native Swift/ObjC method
    this.bkdView.configureFlashButtonWithVisiblePositionIconSizeTintColorBackgroundColorCornerRadiusPaddingUseCustomIconCustomIconFlashOnCustomIconFlashOff(
      visible,
      nativePosition,
      iconSize,
      nativeTintColor,
      nativeBackgroundColor,
      cornerRadius,
      padding,
      useCustomIcon,
      nativeFlashOnImage,
      nativeFlashOffImage
    );
  }


   // --- Helper Method Definition (iOS equivalent of decodeBase64ToBitmap) ---
  

  configureCloseButton(
    visible: boolean,
    position: number[],
    iconSize: number,
    tintColor: string | Color | null,
    backgroundColor: string | Color | null,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    customIcon: string,
    onClose?: () => void
  ): void {
    if (!this.bkdView) {
      return;
    }

    // ✅ Safely handle nullable tintColor
    const nativeTintColor = tintColor != null
      ? (tintColor instanceof Color
        ? tintColor
        : new Color(tintColor as string)).ios
      : null;

    // ✅ Safely handle nullable backgroundColor
    const nativeBackgroundColor = backgroundColor != null
      ? (backgroundColor instanceof Color
        ? backgroundColor
        : new Color(backgroundColor as string)).ios
      : null;

    const cgPoint: CGPoint = { x: position[0], y: position[1] };
    const nativePosition = NSValue.valueWithCGPoint(cgPoint);

    let customIconImage: UIImage = null;
    if (useCustomIcon) {
      customIconImage = this.decodeBase64ToImage(customIcon);
    }

    const nativeOnClose = onClose ? () => {
      onClose();
    } : null;

    this.bkdView.configureCloseButtonWithVisiblePositionIconSizeTintColorBackgroundColorCornerRadiusPaddingUseCustomIconCustomIconOnClose(
      visible,
      nativePosition,
      iconSize,
      nativeTintColor,
      nativeBackgroundColor,
      cornerRadius,
      padding,
      useCustomIcon,
      customIconImage,
      nativeOnClose
    );
  }





  configureZoomButton(
    visible: boolean,
    position: number[], // [xDp, yDp]
    iconSize: number,
    tintColor: string | Color | null,
    backgroundColor: string | Color | null,
    cornerRadius: number,
    padding: number,
    useCustomIcon: boolean,
    zoomInIconBase64: string,
    zoomOutIconBase64: string,
    zoomedInFactor: number,
    zoomedOutFactor: number
  ): void {
    if (!this.bkdView) {
      return;
    }

    // ✅ 1. Null-safe conversion of tintColor
    const nativeTintColor = tintColor != null
      ? (tintColor instanceof Color
        ? tintColor
        : new Color(tintColor as string)).ios
      : null;

    // ✅ 2. Null-safe conversion of backgroundColor
    const nativeBackgroundColor = backgroundColor != null
      ? (backgroundColor instanceof Color
        ? backgroundColor
        : new Color(backgroundColor as string)).ios
      : null;

    // 3. Convert Position (JS number[] -> native CGPoint, wrapped in NSValue)
    const cgPoint: CGPoint = { x: position[0], y: position[1] };
    const nativePosition = NSValue.valueWithCGPoint(cgPoint);

    // 4. Convert Base64 Strings to native UIImage
    let nativeZoomInImage: UIImage = null;
    let nativeZoomOutImage: UIImage = null;

    if (useCustomIcon) {
      nativeZoomInImage = this.decodeBase64ToImage(zoomInIconBase64);
      nativeZoomOutImage = this.decodeBase64ToImage(zoomOutIconBase64);
    }

    // 5. Call the native iOS method
    this.bkdView.configureZoomButtonWithVisiblePositionIconSizeTintColorBackgroundColorCornerRadiusPaddingUseCustomIconCustomIconZoomedInCustomIconZoomedOutZoomedInFactorZoomedOutFactor(
      visible,
      nativePosition,
      iconSize,
      nativeTintColor,
      nativeBackgroundColor,
      cornerRadius,
      padding,
      useCustomIcon,
      nativeZoomInImage,
      nativeZoomOutImage,
      zoomedInFactor,
      zoomedOutFactor
    );
  }


  // --- Required Helper Method (Must be defined in your class) ---

  /**
   * Decodes a Base64 string into a native UIImage object.
   * This is the iOS equivalent of decodeBase64ToBitmap used in Android.
   */
  private decodeBase64ToImage(base64String: string): UIImage {
    if (!base64String) {
      return null;
    }

    // Remove potential header (e.g., "data:image/png;base64,")
    const cleanString = base64String.replace(/^data:image\/(png|jpeg);base64,/, '');

    // Convert Base64 string to NSData
    const nsData = NSData.alloc().initWithBase64EncodedStringOptions(
      cleanString,
      NSDataBase64DecodingOptions.NSDataBase64DecodingIgnoreUnknownCharacters
    );

    if (nsData) {
      // Convert NSData to UIImage
      return UIImage.imageWithData(nsData);
    }

    return null;
  }



  setARResultLimit(resultLimit: number): void {
    this.bkdView.config.arConfig.resultLimit = resultLimit
  }

  setARContinueScanningOnLimit(enabled: boolean): void {
    this.bkdView.config.arConfig.continueScanningOnLimit = enabled
  }

  setAREmitResultsAtSessionEndOnly(enabled: boolean): void {
    this.bkdView.config.arConfig.emitResultsAtSessionEndOnly = enabled
  }

  getARResultLimit(): any {
    return this.bkdView.config.arConfig.resultLimit;
  }

  getARContinueScanningOnLimit(): any {
    return this.bkdView.config.arConfig.continueScanningOnLimit;
  }

  getAREmitResultsAtSessionEndOnly(): any {
    return this.bkdView.config.arConfig.emitResultsAtSessionEndOnly;
  }
 
   getResultDisappearanceDelayMs(): any {
     return this.bkdView.config.arConfig.resultDisappearanceDelayMs
   }
 
   setARLocationTransitionSpeed(speed : number) : void {
     this.bkdView.config.arConfig.locationTransitionSpeed = speed
   }
 
   getARLocationTransitionSpeed(): any {
     return this.bkdView.config.arConfig.locationTransitionSpeed
   }
 
   setARSelectedLocationLineWidth(width : number) : void {
     this.bkdView.config.arConfig.selectedLocationLineWidth = width
   }
 
   getARSelectedLocationLineWidth(): any {
     return this.bkdView.config.arConfig.selectedLocationLineWidth
   }
 
   setARNonSelectedLocationLineWidth(width: number): void {
     this.bkdView.config.arConfig.nonSelectedLocationLineWidth = width
   }
 
   getARNonSelectedLocationLineWidth(): any {
     return this.bkdView.config.arConfig.nonSelectedLocationLineWidth
   }
 
   setARHeaderTextFormat(format : string) : void {
     this.bkdView.config.arConfig.headerTextFormat = format
   }
 
   getARHeaderTextFormat(format: string): void {
     return this.bkdView.config.arConfig.headerTextFormat
   }

  setRoiCenterMark(roiCenterMark: number): void {
    this.bkdView.config.roiCenterMark = roiCenterMark;
  }

  getRoiCenterMark(): number {
    return this.bkdView.config.roiCenterMark;
  }

  resetARCache(): void {
    this.bkdView.resetARCache();
  }

  setARReturnOnlyMatchedResults(enabled: boolean): void {
    this.bkdView.config.arConfig.returnOnlyMatchedResults = enabled;
  }

  getARReturnOnlyMatchedResults(): boolean {
    return this.bkdView.config.arConfig.returnOnlyMatchedResults;
  }

  setARDisplayOnlyMatchedResults(enabled: boolean): void {
    this.bkdView.config.arConfig.displayOnlyMatchedResults = enabled;
  }

  getARDisplayOnlyMatchedResults(): boolean {
    return this.bkdView.config.arConfig.displayOnlyMatchedResults;
  }

  setDecoderMatchFilter(filter: string): void {
    this.bkdView.config.decoderConfig.matchFilter = filter;
  }

  getDecoderMatchFilter(): string {
    return this.bkdView.config.decoderConfig.matchFilter;
  }

  setDecoderReturnOnlyMatchedResults(enabled: boolean): void {
    this.bkdView.config.decoderConfig.returnOnlyMatchedResults = enabled;
  }

  getDecoderReturnOnlyMatchedResults(): boolean {
    return this.bkdView.config.decoderConfig.returnOnlyMatchedResults;
  }

  // ---------------------------------------------------------------------------
  // Decoder: deblur, effort and smart grid per barcode type
  // ---------------------------------------------------------------------------

  setCode128Deblur(deblur: number): void {
    this.bkdView.config.decoderConfig.code128Deblur = deblur;
  }

  getCode128Deblur(): any {
    return this.bkdView.config.decoderConfig.code128Deblur;
  }

  setQrDeblur(deblur: number): void {
    this.bkdView.config.decoderConfig.qr.deblur = deblur;
  }

  getQrDeblur(): any {
    return this.bkdView.config.decoderConfig.qr.deblur;
  }

  setQrEffort(effort: number): void {
    this.bkdView.config.decoderConfig.qr.effort = effort;
  }

  getQrEffort(): any {
    return this.bkdView.config.decoderConfig.qr.effort;
  }

  setQrSmartGrid(smartGrid: number): void {
    this.bkdView.config.decoderConfig.qr.smartGrid = smartGrid;
  }

  getQrSmartGrid(): any {
    return this.bkdView.config.decoderConfig.qr.smartGrid;
  }

  setDatamatrixDeblur(deblur: number): void {
    this.bkdView.config.decoderConfig.datamatrix.deblur = deblur;
  }

  getDatamatrixDeblur(): any {
    return this.bkdView.config.decoderConfig.datamatrix.deblur;
  }

  setDatamatrixEffort(effort: number): void {
    this.bkdView.config.decoderConfig.datamatrix.effort = effort;
  }

  getDatamatrixEffort(): any {
    return this.bkdView.config.decoderConfig.datamatrix.effort;
  }

  setDatamatrixSmartGrid(smartGrid: number): void {
    this.bkdView.config.decoderConfig.datamatrix.smartGrid = smartGrid;
  }

  getDatamatrixSmartGrid(): any {
    return this.bkdView.config.decoderConfig.datamatrix.smartGrid;
  }

  setAztecDeblur(deblur: number): void {
    this.bkdView.config.decoderConfig.aztec.deblur = deblur;
  }

  getAztecDeblur(): any {
    return this.bkdView.config.decoderConfig.aztec.deblur;
  }

  setAztecSmartGrid(smartGrid: number): void {
    this.bkdView.config.decoderConfig.aztec.smartGrid = smartGrid;
  }

  getAztecSmartGrid(): any {
    return this.bkdView.config.decoderConfig.aztec.smartGrid;
  }

  setPdf417Deblur(deblur: number): void {
    this.bkdView.config.decoderConfig.PDF417.deblur = deblur;
  }

  getPdf417Deblur(): any {
    return this.bkdView.config.decoderConfig.PDF417.deblur;
  }

  setPdf417Effort(effort: number): void {
    this.bkdView.config.decoderConfig.PDF417.effort = effort;
  }

  getPdf417Effort(): any {
    return this.bkdView.config.decoderConfig.PDF417.effort;
  }

  /**
   * OCR Text recognition languages, BCP 47 codes such as "en", "de", "sr-Latn" (getAvailableTextLanguages lists them).
   * An empty list uses the recognizer's default languages.
   */
  setOcrTextLanguages(languages: string[]): void {
    const nativeLanguages = NSMutableArray.alloc<string>().init();
    (languages || []).filter((language) => !!language).forEach((language) => nativeLanguages.addObject(language));
    this.bkdView.config.decoderConfig.ocrText.languages = nativeLanguages;
  }

  getOcrTextLanguages(): string[] {
    return this.nsArrayToArray(this.bkdView.config.decoderConfig.ocrText.languages);
  }

  setBarcodeTypeDecodingMethod(decoder: BarkoderConstants.DecoderType, decodingMethod: BarkoderConstants.DecodingMethod): void {
    // DecoderType and DecodingMethod have the SDK's values
    const specificConfig = this.bkdView.config.decoderConfig.getConfigForDecoder(decoder);
    if (specificConfig) {
      specificConfig.decodingMethod = decodingMethod;
    }
  }

  getBarcodeTypeDecodingMethod(decoder: BarkoderConstants.DecoderType): any {
    const specificConfig = this.bkdView.config.decoderConfig.getConfigForDecoder(decoder);
    return specificConfig ? specificConfig.decodingMethod : null;
  }

  setCustomOptionString(optionName: string, optionValue: string): void {
    this.bkdView.config.decoderConfig.setcustomOptionStringValue(optionName, optionValue);
  }

  getCustomOptionString(optionName: string): any {
    return this.bkdView.config.decoderConfig.getcustomOptionString(optionName);
  }

  // ---------------------------------------------------------------------------
  // Locations and result confirmation
  // ---------------------------------------------------------------------------

  setLocationCornerRadius(locationCornerRadius: number): void {
    this.bkdView.config.locationCornerRadius = locationCornerRadius;
  }

  getLocationCornerRadius(): any {
    return this.bkdView.config.locationCornerRadius;
  }

  setResultConfirmationCount(resultConfirmationCount: number): void {
    this.bkdView.config.resultConfirmationCount = resultConfirmationCount;
  }

  getResultConfirmationCount(): any {
    return this.bkdView.config.resultConfirmationCount;
  }

  setResultConfirmationMinDurationMs(resultConfirmationMinDurationMs: number): void {
    this.bkdView.config.resultConfirmationMinDurationMs = resultConfirmationMinDurationMs;
  }

  getResultConfirmationMinDurationMs(): any {
    return this.bkdView.config.resultConfirmationMinDurationMs;
  }

  setResultConfirmationTimeoutMs(resultConfirmationTimeoutMs: number): void {
    this.bkdView.config.resultConfirmationTimeoutMs = resultConfirmationTimeoutMs;
  }

  getResultConfirmationTimeoutMs(): any {
    return this.bkdView.config.resultConfirmationTimeoutMs;
  }

  setResultConfirmationResetOnNewBarcodeMs(resultConfirmationResetOnNewBarcodeMs: number): void {
    this.bkdView.config.resultConfirmationResetOnNewBarcodeMs = resultConfirmationResetOnNewBarcodeMs;
  }

  getResultConfirmationResetOnNewBarcodeMs(): any {
    return this.bkdView.config.resultConfirmationResetOnNewBarcodeMs;
  }

  setShowFrameCandidates(enabled: boolean): void {
    this.bkdView.config.showFrameCandidates = enabled;
  }

  getShowFrameCandidates(): any {
    return this.bkdView.config.showFrameCandidates;
  }

  // ---------------------------------------------------------------------------
  // Camera exposure
  // ---------------------------------------------------------------------------

  /**
   * Meters auto exposure on the middle of the region of interest: sizePercent is the metered area, percent of the
   * region's width and height (e.g. 30); 0 turns it off.
   */
  setRoiExposureMetering(roiExposureMetering: number): void {
    this._roiExposureMetering = roiExposureMetering;
    this.bkdView.setROIExposureMeteringWithSizePercent(roiExposureMetering);
  }

  getRoiExposureMetering(): any {
    return this._roiExposureMetering;
  }

  /**
   * Cycles through these exposure compensation values, such as [-1, 0, 1]. An empty list stops it.
   */
  setExposureCompensationSequence(sequence: number[]): void {
    const values = (sequence || []).slice();
    this._exposureCompensationSequence = values;
    // The SDK takes [Float]: Math.fround gives each value exactly as a Float, so the bridge always accepts it
    const nativeValues = NSMutableArray.alloc<number>().init();
    values.forEach((value) => nativeValues.addObject(Math.fround(value)));
    this.bkdView.setExposureCompensationSequence(nativeValues);
  }

  getExposureCompensationSequence(): number[] {
    return this._exposureCompensationSequence.slice();
  }

  // ---------------------------------------------------------------------------
  // AR mode
  // ---------------------------------------------------------------------------

  setARLocationTransitionAcceleration(arLocationTransitionAcceleration: number): void {
    this.bkdView.config.arConfig.locationTransitionAcceleration = arLocationTransitionAcceleration;
  }

  getARLocationTransitionAcceleration(): any {
    return this.bkdView.config.arConfig.locationTransitionAcceleration;
  }

  setARLocationTransitionDeceleration(arLocationTransitionDeceleration: number): void {
    this.bkdView.config.arConfig.locationTransitionDeceleration = arLocationTransitionDeceleration;
  }

  getARLocationTransitionDeceleration(): any {
    return this.bkdView.config.arConfig.locationTransitionDeceleration;
  }

  setARUseGyroscope(arUseGyroscope: boolean): void {
    this.bkdView.config.arConfig.useGyroscope = arUseGyroscope;
  }

  getARUseGyroscope(): any {
    return this.bkdView.config.arConfig.useGyroscope;
  }

  setARHideOutsideScanArea(arHideOutsideScanArea: boolean): void {
    this.bkdView.config.arConfig.hideOutsideScanArea = arHideOutsideScanArea;
  }

  getARHideOutsideScanArea(): any {
    return this.bkdView.config.arConfig.hideOutsideScanArea;
  }

  setARSkipTrackedRegions(arSkipTrackedRegions: boolean): void {
    this.bkdView.config.arConfig.skipTrackedRegions = arSkipTrackedRegions;
  }

  getARSkipTrackedRegions(): any {
    return this.bkdView.config.arConfig.skipTrackedRegions;
  }

  setARSkipRefreshMs(arSkipRefreshMs: number): void {
    this.bkdView.config.arConfig.skipRefreshMs = arSkipRefreshMs;
  }

  getARSkipRefreshMs(): any {
    return this.bkdView.config.arConfig.skipRefreshMs;
  }

  setARSkipMaxResults(arSkipMaxResults: number): void {
    this.bkdView.config.arConfig.skipMaxResults = arSkipMaxResults;
  }

  getARSkipMaxResults(): any {
    return this.bkdView.config.arConfig.skipMaxResults;
  }

  setARSkipMaxSpeedPercent(arSkipMaxSpeedPercent: number): void {
    this.bkdView.config.arConfig.skipMaxSpeedPercent = arSkipMaxSpeedPercent;
  }

  getARSkipMaxSpeedPercent(): any {
    return this.bkdView.config.arConfig.skipMaxSpeedPercent;
  }

  setARSkipLookWhileMoving(arSkipLookWhileMoving: boolean): void {
    this.bkdView.config.arConfig.skipLookWhileMoving = arSkipLookWhileMoving;
  }

  getARSkipLookWhileMoving(): any {
    return this.bkdView.config.arConfig.skipLookWhileMoving;
  }

  setARShowSkippedShade(arShowSkippedShade: boolean): void {
    this.bkdView.config.arConfig.showSkippedShade = arShowSkippedShade;
  }

  getARShowSkippedShade(): any {
    return this.bkdView.config.arConfig.showSkippedShade;
  }

  setARAppearDurationMs(arAppearDurationMs: number): void {
    this.bkdView.config.arConfig.appearDurationMs = arAppearDurationMs;
  }

  getARAppearDurationMs(): any {
    return this.bkdView.config.arConfig.appearDurationMs;
  }

  setARAppearStartPercent(arAppearStartPercent: number): void {
    this.bkdView.config.arConfig.appearStartPercent = arAppearStartPercent;
  }

  getARAppearStartPercent(): any {
    return this.bkdView.config.arConfig.appearStartPercent;
  }

  setARAppearCurve(arAppearCurve: number): void {
    this.bkdView.config.arConfig.appearCurve = arAppearCurve;
  }

  getARAppearCurve(): any {
    return this.bkdView.config.arConfig.appearCurve;
  }

  setARCornerRadius(arCornerRadius: number): void {
    this.bkdView.config.arConfig.cornerRadius = arCornerRadius;
  }

  getARCornerRadius(): any {
    return this.bkdView.config.arConfig.cornerRadius;
  }

  setARRevealMaxSpeedPercent(arRevealMaxSpeedPercent: number): void {
    this.bkdView.config.arConfig.revealMaxSpeedPercent = arRevealMaxSpeedPercent;
  }

  getARRevealMaxSpeedPercent(): any {
    return this.bkdView.config.arConfig.revealMaxSpeedPercent;
  }

  setARGlideMaxJump(arGlideMaxJump: number): void {
    this.bkdView.config.arConfig.glideMaxJump = arGlideMaxJump;
  }

  getARGlideMaxJump(): any {
    return this.bkdView.config.arConfig.glideMaxJump;
  }

  setARPredictionMaxMs(arPredictionMaxMs: number): void {
    this.bkdView.config.arConfig.predictionMaxMs = arPredictionMaxMs;
  }

  getARPredictionMaxMs(): any {
    return this.bkdView.config.arConfig.predictionMaxMs;
  }

  /**
   * AR mode's decoding timeout: a frame's decode stops after this many ms. Used instead of the
   * decoder's decodingTimeoutMs while AR is on. 0: no limit. Default 400.
   */
  setARDecodingTimeoutMs(arDecodingTimeoutMs: number): void {
    this.bkdView.config.arConfig.decodingTimeoutMs = arDecodingTimeoutMs;
  }

  getARDecodingTimeoutMs(): any {
    return this.bkdView.config.arConfig.decodingTimeoutMs;
  }

  setARScanLayoutAutoAccept(arScanLayoutAutoAccept: boolean): void {
    this.bkdView.config.arConfig.scanLayoutAutoAccept = arScanLayoutAutoAccept;
  }

  getARScanLayoutAutoAccept(): any {
    return this.bkdView.config.arConfig.scanLayoutAutoAccept;
  }

  setARScanLayoutTextInside(arScanLayoutTextInside: boolean): void {
    this.bkdView.config.arConfig.scanLayoutTextInside = arScanLayoutTextInside;
  }

  getARScanLayoutTextInside(): any {
    return this.bkdView.config.arConfig.scanLayoutTextInside;
  }

  // ---------------------------------------------------------------------------
  // Scan layouts
  // ---------------------------------------------------------------------------

  /**
   * The scan layout (JSON): labels described as an anchor barcode plus the fields around it. Empty: none.
   * checkScanLayout tells whether the SDK can use it.
   */
  setScanLayout(scanLayout: string): void {
    this.bkdView.config.decoderConfig.scanLayout = scanLayout;
  }

  getScanLayout(): any {
    return this.bkdView.config.decoderConfig.scanLayout;
  }

  /**
   * Ends the label being collected: the next frame starts a new one (AR mode: the Reset button).
   */
  resetScanLayout(): void {
    this.bkdView.resetScanLayout();
  }

  /**
   * Returns the label collected so far and starts the next one (AR mode: the Accept button).
   */
  acceptScanLayout(): void {
    this.bkdView.acceptScanLayout();
  }

  /**
   * Configures the Reset and Accept buttons shown for scan layouts in AR mode. Anything left out keeps the SDK's default.
   * @param frame [x, y, width, height] of the two buttons' area, in points
   * @param titles [reset, accept]
   * @param iconsBase64 [reset, accept]
   * @param textColor titles and icons
   * @param backgroundColors [reset, acceptWaiting, acceptRequired, acceptComplete]
   * @param cornerRadius in points; below 0 keeps the default (12 pt)
   */
  configureScanLayoutButtons(
    visible: boolean,
    frame: number[] | null = null,
    titles: string[] | null = null,
    iconsBase64: string[] | null = null,
    textColor: string | Color | null = null,
    backgroundColors: (string | Color)[] | null = null,
    cornerRadius: number = -1
  ): void {
    if (!this.bkdView) {
      return;
    }

    const rect: CGRect | null = frame && frame.length === 4
      ? { origin: { x: frame[0], y: frame[1] }, size: { width: frame[2], height: frame[3] } }
      : null;
    const nativeFrame = rect ? NSValue.valueWithCGRect(rect) : null;

    const title = (index: number): string | null => titles && titles.length > index ? titles[index] : null;
    const icon = (index: number): UIImage | null => iconsBase64 && iconsBase64.length > index ? this.decodeBase64ToImage(iconsBase64[index]) : null;
    const background = (index: number): UIColor | null => backgroundColors && backgroundColors.length > index
      ? this.colorToUIColorOrNull(backgroundColors[index])
      : null;

    this.bkdView.configureScanLayoutButtonsWithVisibleFrameResetTitleAcceptTitleResetIconAcceptIconTitleColorResetColorAcceptColorWaitingAcceptColorRequiredAcceptColorCompleteCornerRadiusOnStateChanged(
      visible,
      nativeFrame,
      title(0),
      title(1),
      icon(0),
      icon(1),
      this.colorToUIColorOrNull(textColor),
      background(0),
      background(1),
      background(2),
      background(3),
      cornerRadius >= 0 ? cornerRadius : null,
      null
    );
  }

  // ---------------------------------------------------------------------------
  // App-wide (global) settings
  // ---------------------------------------------------------------------------

  /**
   * Auto boost for every scanner in the app: frames decode with stronger settings for a barcode the decoder sees
   * but cannot read.
   */
  setAutoBoostEnabled(enabled: boolean): void {
    this.bkdView.config.autoBoostEnabled = enabled;
  }

  isAutoBoostEnabled(): any {
    return this.bkdView.config.autoBoostEnabled;
  }

  /**
   * The OCR Text languages this build reads (the codes setOcrTextLanguages accepts).
   */
  getAvailableTextLanguages(): string[] {
    return this.nsArrayToArray(Config.getAvailableTextLanguages());
  }

  /**
   * Checks a scan layout without setting it: an empty string when the SDK can use it, else what is wrong with it.
   */
  checkScanLayout(scanLayout: string): string {
    return Config.checkScanLayout(scanLayout) || "";
  }

  // GlobalOption has the SDK's values
  setGlobalOption(option: BarkoderConstants.GlobalOption, value: number): number {
    return Config.setGlobalOptionValue(option as number, value);
  }

  getGlobalOption(option: BarkoderConstants.GlobalOption): number {
    return Config.getGlobalOption(option as number);
  }

  // ---------------------------------------------------------------------------
  // ML models (app-wide). The add calls give back the model's index (or a count for the folder calls), -1 or -2 when
  // refused; setMLModel / setMLModelByName give back 0 or -1. error holds the SDK's reason.
  // MLModelType has the SDK's BKModelType values.
  // ---------------------------------------------------------------------------

  addMLModelFile(type: BarkoderConstants.MLModelType, path: string, name: string): BarkoderConstants.MLModelResult {
    const error = new interop.Reference<string>();
    const result = Config.addMLModelFilePathNameError(type as number, path, name, error);
    return this.mlModelResult(result, error);
  }

  /**
   * Adds an ML model from its bytes, given as a base64 string.
   */
  addMLModelData(type: BarkoderConstants.MLModelType, dataBase64: string, name: string): BarkoderConstants.MLModelResult {
    const data = NSData.alloc().initWithBase64EncodedStringOptions(dataBase64 || "", NSDataBase64DecodingOptions.IgnoreUnknownCharacters);
    if (!data) {
      return { result: -1, error: "The model data is not valid base64" };
    }
    const error = new interop.Reference<string>();
    const result = Config.addMLModelDataDataNameError(type as number, data, name, error);
    return this.mlModelResult(result, error);
  }

  /**
   * Adds an ML model from the app bundle: iOS has no assets, so assetPath is a file in the app bundle.
   */
  addMLModelAsset(type: BarkoderConstants.MLModelType, assetPath: string, name: string): BarkoderConstants.MLModelResult {
    return this.addMLModelFile(type, this.bundlePath(assetPath), name);
  }

  addMLModelFolder(type: BarkoderConstants.MLModelType, path: string): BarkoderConstants.MLModelResult {
    const error = new interop.Reference<string>();
    const result = Config.addMLModelFolderPathError(type as number, path, error);
    return this.mlModelResult(result, error);
  }

  /**
   * Adds every ML model of the type in a folder of the app bundle (iOS has no assets).
   */
  addMLModelAssets(type: BarkoderConstants.MLModelType, assetFolder: string): BarkoderConstants.MLModelResult {
    return this.addMLModelFolder(type, this.bundlePath(assetFolder));
  }

  getMLModelCount(type: BarkoderConstants.MLModelType): number {
    return Config.getMLModelCount(type as number);
  }

  /**
   * The model's information as JSON (as Android gives it), or an empty string for a wrong index.
   */
  getMLModelInfo(type: BarkoderConstants.MLModelType, index: number): string {
    const info = Config.getMLModelInfoIndex(type as number, index);
    if (!info) {
      return "";
    }
    try {
      if (NSJSONSerialization.isValidJSONObject(info)) {
        const data = NSJSONSerialization.dataWithJSONObjectOptionsError(info, NSJSONWritingOptions.SortedKeys);
        if (data) {
          return NSString.alloc().initWithDataEncoding(data, NSUTF8StringEncoding).toString();
        }
      }
    } catch (e) {
      console.error("getMLModelInfo: could not convert the model's information to JSON:", e);
    }
    return info.description;
  }

  setMLModel(type: BarkoderConstants.MLModelType, index: number): BarkoderConstants.MLModelResult {
    const error = new interop.Reference<string>();
    const result = Config.setMLModelIndexError(type as number, index, error);
    return this.mlModelResult(result, error);
  }

  setMLModelByName(type: BarkoderConstants.MLModelType, name: string): BarkoderConstants.MLModelResult {
    const error = new interop.Reference<string>();
    const result = Config.setMLModelByNameNameError(type as number, name, error);
    return this.mlModelResult(result, error);
  }

  /**
   * The index of the selected model of the type (0 = the build's default; -1: none).
   */
  getMLModel(type: BarkoderConstants.MLModelType): number {
    return Config.getMLModel(type as number);
  }

  /**
   * Configures the Barkoder functionality based on the provided configuration
   */
  configureBarkoder(config: BarkoderConstants.BarkoderConfig): void {
    const nsString = NSString.stringWithString(config.toJsonString());
    const jsonData = nsString.dataUsingEncoding(NSUTF8StringEncoding);
    BarkoderHelper.applyConfigSettingsFromJsonJsonDataFinished(
      this.bkdView.config,
      jsonData,
      (resultConfig: BarkoderConfig, error: NSError) => {
        if (error) {
          console.error(
            "Error applying config settings:",
            error.localizedDescription
          );
        } else {
          console.log("Config settings applied successfully:", resultConfig);
        }
      }
    );
  }

  private hexToUIColor(hexColor: string): UIColor {
    hexColor = hexColor.replace("#", "");
    const red = parseInt(hexColor.substring(0, 2), 16) / 255.0;
    const green = parseInt(hexColor.substring(2, 4), 16) / 255.0;
    const blue = parseInt(hexColor.substring(4, 6), 16) / 255.0;
    return new UIColor({ red: red, green: green, blue: blue, alpha: 1 });
  }

  // A color as a UIColor; null (the SDK's default) when it is missing or cannot be read
  private colorToUIColorOrNull(color: string | Color | null): UIColor | null {
    if (color == null || color === "") {
      return null;
    }
    try {
      return (color instanceof Color ? color : new Color(color as string)).ios;
    } catch (e) {
      return null;
    }
  }

  private nsArrayToArray(nsArray: any): any[] {
    if (!nsArray) {
      return [];
    }
    if (Array.isArray(nsArray)) {
      return nsArray.slice();
    }
    const result: any[] = [];
    for (let i = 0; i < nsArray.count; i++) {
      result.push(nsArray.objectAtIndex(i));
    }
    return result;
  }

  private mlModelResult(result: number, error: interop.Reference<string>): BarkoderConstants.MLModelResult {
    const errorText = error.value;
    return { result: result, error: errorText ? String(errorText) : "" };
  }

  // A path in the app bundle, for the asset calls (iOS has no assets)
  private bundlePath(assetPath: string): string {
    const relative = (assetPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
    const base = NSBundle.mainBundle.resourcePath || NSBundle.mainBundle.bundlePath;
    return relative ? `${base}/${relative}` : base;
  }

  private getPropertiesAndMethods(obj: any): void {
    const propertiesAndMethods: string[] = [];

    for (let key in obj) {
      console.log(`Key: ${key}, Value: ${obj[key]}`);
    }
  }
}

@NativeClass
export class BarkoderViewWraper extends UIResponder
  implements BarkoderResultDelegate {
  public callback: any;
  static ObjCProtocols = [BarkoderResultDelegate];

  constructor(callback: BarkoderConstants.BarkoderResultCallback) {
    super();
    this.callback = callback;
  }

  scanningFinishedThumbnailsImage(
    decoderResults: NSArray<DecoderResult> | DecoderResult[],
    thumbnails: NSArray<UIImage> | UIImage[] | null,
    image: UIImage | null
  ): void {
    const jsThumbnails: ImageSource[] = [];

    // Convert thumbnails
    if (thumbnails instanceof NSArray) {
      for (let i = 0; i < thumbnails.count; i++) {
        const uiImage = thumbnails.objectAtIndex(i);
        const imgSrc = new ImageSource();
        imgSrc.setNativeSource(uiImage);
        jsThumbnails.push(imgSrc);
      }
    }

    const jsResults: any[] = [];

    if (decoderResults instanceof NSArray) {
      for (let i = 0; i < decoderResults.count; i++) {
        const result = decoderResults.objectAtIndex(i);
        jsResults.push(this._convertResult(result));
      }
    }

    // Convert image
    let convertedImage: ImageSource | null = null;
    if (image) {
      convertedImage = new ImageSource();
      convertedImage.setNativeSource(image);
    }

    // Fire JS callback
    this.callback.scanningFinished(jsResults, jsThumbnails, convertedImage);
  }

  static new(): BarkoderViewWraper {
    return super.new.call(this);
  }

  private _convertResult(result: any): any {
    const extras: { key: string; value: string }[] = [];

    if (result.extra && result.extra.allKeys) {
      const keys = result.extra.allKeys;
      for (let i = 0; i < keys.count; i++) {
        const key = keys.objectAtIndex(i);
        const value = result.extra.objectForKey(key);
        extras.push({
          key: key.toString(),
          value: value?.toString?.() ?? '',
        });
      }
    }

    return {
      textualData: result.textualData,
      extra: extras,
      // add other fields if needed (e.g., barcodeType, location, etc.)
    };
  }
}
