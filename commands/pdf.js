const { MessageMedia } = require('whatsapp-web.js');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const fs = require('fs');


// Convert single image to PDF (returns Buffer)
async function imageToPdf(inputBuffer, mime) {
  try {
    // Force JPEG first, then fallback to PNG
    let processedImageBuffer;
    let format;
    try {
      processedImageBuffer = await sharp(inputBuffer)
        .jpeg({ quality: 85 })
        .toBuffer();
      format = 'jpeg';
    } catch {
      console.warn('⚠ JPEG conversion failed, falling back to PNG...');
      processedImageBuffer = await sharp(inputBuffer).png().toBuffer();
      format = 'png';
    }

    // Get dimensions from Sharp
    const metadata = await sharp(processedImageBuffer).metadata();
    const { width, height } = metadata;

    // Create PDF with pdf-lib
    const pdfDoc = await PDFDocument.create();
    let embeddedImage;
    if (format === 'jpeg') {
      embeddedImage = await pdfDoc.embedJpg(processedImageBuffer);
    } else {
      embeddedImage = await pdfDoc.embedPng(processedImageBuffer);
    }

    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: width,
      height: height,
    });

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  } catch (err) {
    console.error('❌ PDF conversion failed:', err);
    throw err;
  }
}

// Multiple images to PDF converter
async function multipleImagesToPdf(imageBuffers, mimetypes) {
  try {
    console.log(`📚 Creating PDF from ${imageBuffers.length} images...`);
    const pdfDoc = await PDFDocument.create();

    for (let i = 0; i < imageBuffers.length; i++) {
      const imageBuffer = imageBuffers[i];
      console.log(`🖼️ Processing image ${i + 1}/${imageBuffers.length}...`);

      try {
        let processedImageBuffer;
        let format;

        // Try JPEG first
        try {
          processedImageBuffer = await sharp(imageBuffer)
            .jpeg({ quality: 85 })
            .toBuffer();
          format = 'jpeg';
        } catch {
          processedImageBuffer = await sharp(imageBuffer).png().toBuffer();
          format = 'png';
        }

        // Embed according to format
        let embeddedImage;
        if (format === 'jpeg') {
          embeddedImage = await pdfDoc.embedJpg(processedImageBuffer);
        } else {
          embeddedImage = await pdfDoc.embedPng(processedImageBuffer);
        }

        const { width, height } = embeddedImage;
        const maxWidth = 595;
        const maxHeight = 842;

        let pageWidth = width;
        let pageHeight = height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          pageWidth = width * ratio;
          pageHeight = height * ratio;
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        page.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
        });

        console.log(`✅ Added image ${i + 1}/${imageBuffers.length} to PDF`);
      } catch (imageError) {
        console.error(`❌ Failed to process image ${i + 1}:`, imageError.message);
        continue;
      }
    }

    if (pdfDoc.getPages().length === 0) {
      throw new Error('No images could be processed successfully');
    }

    console.log('💾 Saving multi-page PDF...');
    const pdfBytes = await pdfDoc.save();
    console.log('✅ Multi-page PDF created successfully');
    return Buffer.from(pdfBytes);
  } catch (error) {
    console.error('❌ Multiple images processing error:', error);
    throw new Error(`Failed to create PDF: ${error.message}`);
  }
}

// --- Rest of your existing functions (unchanged) ---
async function convertSingle(msg, client) {
  console.log('🖼️ Starting single image to PDF conversion');

  try {
    const media = await msg.downloadMedia();
    if (!media) {
      await msg.reply('❌ Failed to download media. Please try again.');
      return;
    }

    if (!media.mimetype || !media.mimetype.startsWith('image/')) {
      await msg.reply('❌ Please send an image file (JPEG, PNG, GIF, BMP, WEBP).');
      return;
    }

    if (!media.data) {
      await msg.reply('❌ No image data received. Please try again.');
      return;
    }

    console.log('🔄 Converting to PDF...');
    const pdfBuffer = await imageToPdf(
      Buffer.from(media.data, 'base64'),
      media.mimetype
    );

    const pdfMedia = new MessageMedia(
      'application/pdf',
      pdfBuffer.toString('base64'),
      'converted.pdf'
    );

    console.log('📤 Sending PDF...');
    await client.sendMessage(
      msg.from,
      pdfMedia,
      {
        sendMediaAsDocument: true,
        caption: '✅ Here is your converted PDF! 📄'
      }
    );

    console.log(`✅ PDF sent successfully to ${msg.from}`);
  } catch (error) {
    console.error('❌ Conversion error:', error);
    await msg.reply('❌ Failed to convert image to PDF. Please try again.');
  }
}

async function addToBuffer(msg, client) {
  const media = await msg.downloadMedia();
  if (!media || !media.mimetype.startsWith('image/')) {
    await msg.reply('❌ Please send image files only (JPEG, PNG, GIF, BMP, WEBP).');
    return;
  }

  if (!client.imageBuffer) client.imageBuffer = [];
  if (!client.imageMimetypes) client.imageMimetypes = [];

  if (client.imageBuffer.length >= 20) {
    await msg.reply('❌ Maximum 20 images allowed.');
    return;
  }

  client.imageBuffer.push(Buffer.from(media.data, 'base64'));
  client.imageMimetypes.push(media.mimetype);

  await msg.reply(`✅ Image ${client.imageBuffer.length} added! Send more images or type !createpdf.`);
}

async function createMultiPdf(msg, client) {
  if (!client.imageBuffer || client.imageBuffer.length === 0) {
    await msg.reply('❌ No images found.');
    return;
  }

  console.log(`🔄 Processing ${client.imageBuffer.length} images...`);
  const pdfBuffer = await multipleImagesToPdf(
    client.imageBuffer,
    client.imageMimetypes || []
  );

  const pdfMedia = new MessageMedia(
    'application/pdf',
    pdfBuffer.toString('base64'),
    `converted-${client.imageBuffer.length}-images.pdf`
  );

  await client.sendMessage(
    msg.from,
    pdfMedia,
    {
      sendMediaAsDocument: true,
      caption: `✅ Here is your PDF with ${client.imageBuffer.length} images! 📄`
    }
  );

  client.imageBuffer = [];
  client.imageMimetypes = [];
}

async function clearBuffer(msg, client) {
  client.imageBuffer = [];
  client.imageMimetypes = [];
  await msg.reply('🗑️ Image buffer cleared!');
}

async function getBufferStatus(msg, client) {
  const count = client.imageBuffer ? client.imageBuffer.length : 0;
  await msg.reply(`📊 Current buffer: ${count} images. Maximum: 20 images.`);
}

module.exports = {
  convertSingle,
  addToBuffer,
  createMultiPdf,
  clearBuffer,
  getBufferStatus, 
  multipleImagesToPdf
};
