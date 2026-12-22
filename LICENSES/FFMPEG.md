# FFmpeg and FFprobe

The app ships `ffmpeg.exe` and `ffprobe.exe` as separate programs, run as child
processes. They are licensed under the **GNU GPL version 3** (`GPL-3.0.txt`),
not under the app's MIT license.

## Exact build bundled

- Version: `9.1-essentials_build-www.gyan.dev`, static Windows x64
- Download page: https://www.gyan.dev/ffmpeg/builds/
- FFmpeg source: https://ffmpeg.org/releases/ffmpeg-9.1.tar.xz
- `--enable-gpl --enable-version3`, including libx264, libx265 and libxvid

## SHA-256

```
ed8f66cb877087a96f5bbb40a2944f0e764f2ad8870d5cb647360d912e62bc07  ffmpeg.exe
df0199f606faa88e9ad192732a7c3987acfb647663534c297772e17730611a08  ffprobe.exe
```

## Build configuration

```
configuration:
--enable-gpl
--enable-version3
--enable-static
--disable-w32threads
--disable-autodetect
--enable-cairo
--enable-fontconfig
--enable-iconv
--enable-gnutls
--enable-libxml2
--enable-gmp
--enable-bzlib
--enable-lzma
--enable-zlib
--enable-libcurl
--enable-libsrt
--enable-libssh
--enable-libzmq
--enable-avisynth
--enable-sdl2
--enable-vapoursynth
--enable-libwebp
--enable-libx264
--enable-libx265
--enable-libxvid
--enable-libaom
--enable-libopenjpeg
--enable-libvpx
--enable-mediafoundation
--enable-libass
--enable-libfreetype
--enable-libfribidi
--enable-libharfbuzz
--enable-libvidstab
--enable-libvmaf
--enable-libzimg
--enable-amf
--enable-cuda-llvm
--enable-cuvid
--enable-dxva2
--enable-d3d11va
--enable-d3d12va
--enable-ffnvcodec
--enable-libvpl
--enable-nvdec
--enable-nvenc
--enable-vaapi
--enable-openal
--enable-libgme
--enable-libopenmpt
--enable-libopencore-amrwb
--enable-libmp3lame
--enable-libtheora
--enable-libvo-amrwbenc
--enable-libgsm
--enable-libopencore-amrnb
--enable-libopus
--enable-libspeex
--enable-libvorbis
--enable-librubberband
```

## Corresponding source — written offer

GPLv3 section 6 requires whoever distributes these binaries to provide the
complete corresponding source, including the linked libraries such as x264 and
x265. The publisher satisfies this by either hosting the source archive next to
the download, or by including the written offer below. **Before the installer is
distributed publicly, the publisher must fill in the two bracketed fields and
be able to honor the offer for three years.**

### Written offer (to include with every distributed copy of the installer)

> **Written offer of corresponding source for FFmpeg**
>
> Shakil Screen Recoder bundles `ffmpeg.exe` and `ffprobe.exe` built from
> FFmpeg 9.1 with `--enable-gpl --enable-version3` and the additional libraries
> listed in `LICENSES/FFMPEG.md`. These programs are licensed under the GNU
> General Public License version 3 (see `LICENSES/GPL-3.0.txt`).
>
> As required by GPLv3 section 6, the publisher offers, for a period of
> **three (3) years from the date this copy of the installer was downloaded**,
> to provide to any third party, for a charge no more than the physical cost of
> conveying the source, a complete machine-readable copy of the corresponding
> source code for FFmpeg 9.1 and every GPL/LGPL library linked into the bundled
> binaries (including but not limited to libx264, libx265, libxvid, libaom,
> libvpx, libmp3lame, libopus, libvorbis, libtheora, libass, libfreetype,
> libharfbuzz, libwebp, libopenjpeg, libgme, libopenmpt, libsrt, libssh,
> libzmq, librubberband, libvidstab, libvmaf, libzimg, libgnutls, libgmp,
> libxml2), under the terms of GPL version 3.
>
> Requests may be made in writing to:
>
>     [PUBLISHER LEGAL NAME]
>     [PUBLISHER POSTAL ADDRESS]
>     Email: [PUBLISHER CONTACT EMAIL]
>
> The exact bundled build is recorded in `LICENSES/FFMPEG.md` with its
> SHA-256 hashes and configure flags; the matching source archives will be
> provided on request.

### Publisher checklist (do these at release time)

1. Fill in `[PUBLISHER LEGAL NAME]`, `[PUBLISHER POSTAL ADDRESS]` and
   `[PUBLISHER CONTACT EMAIL]` in the offer above.
2. Mirror the offer into the installer's About → Credits panel (the strings
   live in `src/shared/constants/credits.js`).
3. Archive, next to the installer, the exact source tarballs matching the
   SHA-256 hashes in this file (`ffmpeg-9.1.tar.xz` plus the configure-flagged
   library sources), or host them at a stable URL that the offer can point to.
4. Keep the offer honored for three years from the last distribution date of
   this installer. Keep a log of requests fulfilled.
