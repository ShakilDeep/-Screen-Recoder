// Native WASAPI loopback capture helper (plan 3.2). A standalone helper process
// (not an in-process addon, per spec §4.1) that captures system audio from a
// SELECTED render endpoint - the per-output capability Chromium loopback lacks.
// Modes: "--list" prints render endpoints as JSON; "<deviceId|--default> <seconds>
// <out.wav>" captures loopback PCM to a WAV. Build: see CMakeLists.txt / README.

#include <windows.h>
#include <initguid.h>
#include <mmdeviceapi.h>
#include <audioclient.h>
#include <functiondiscoverykeys_devpkey.h>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <string>
#include <vector>

#define CHECK(hr, msg) if (FAILED(hr)) { fprintf(stderr, "%s (0x%08lx)\n", msg, (unsigned long)(hr)); return 2; }

static std::string narrow(const wchar_t* w) {
  if (!w) return "";
  int n = WideCharToMultiByte(CP_UTF8, 0, w, -1, nullptr, 0, nullptr, nullptr);
  std::string s(n > 0 ? n - 1 : 0, '\0');
  if (n > 0) WideCharToMultiByte(CP_UTF8, 0, w, -1, &s[0], n, nullptr, nullptr);
  return s;
}

static int listEndpoints(IMMDeviceEnumerator* en) {
  IMMDeviceCollection* col = nullptr;
  CHECK(en->EnumAudioEndpoints(eRender, DEVICE_STATE_ACTIVE, &col), "EnumAudioEndpoints");
  UINT count = 0; col->GetCount(&count);
  printf("[");
  for (UINT i = 0; i < count; ++i) {
    IMMDevice* dev = nullptr; col->Item(i, &dev);
    LPWSTR id = nullptr; dev->GetId(&id);
    IPropertyStore* props = nullptr; dev->OpenPropertyStore(STGM_READ, &props);
    PROPVARIANT name; PropVariantInit(&name); props->GetValue(PKEY_Device_FriendlyName, &name);
    printf("%s{\"id\":\"%s\",\"name\":\"%s\"}", i ? "," : "", narrow(id).c_str(), narrow(name.pwszVal).c_str());
    PropVariantClear(&name); props->Release(); CoTaskMemFree(id); dev->Release();
  }
  printf("]\n");
  col->Release();
  return 0;
}

static void writeWavHeader(FILE* f, WAVEFORMATEX* fmt, uint32_t dataBytes) {
  uint32_t byteRate = fmt->nSamplesPerSec * fmt->nBlockAlign;
  uint16_t tag = (fmt->wBitsPerSample == 32) ? 3 : 1;  // IEEE float or PCM
  uint32_t riff = 36 + dataBytes, fmtLen = 16;
  fwrite("RIFF", 1, 4, f); fwrite(&riff, 4, 1, f); fwrite("WAVE", 1, 4, f);
  fwrite("fmt ", 1, 4, f); fwrite(&fmtLen, 4, 1, f);
  fwrite(&tag, 2, 1, f); fwrite(&fmt->nChannels, 2, 1, f); fwrite(&fmt->nSamplesPerSec, 4, 1, f);
  fwrite(&byteRate, 4, 1, f); fwrite(&fmt->nBlockAlign, 2, 1, f); fwrite(&fmt->wBitsPerSample, 2, 1, f);
  fwrite("data", 1, 4, f); fwrite(&dataBytes, 4, 1, f);
}

static int capture(IMMDeviceEnumerator* en, const wchar_t* deviceId, double seconds, const char* outPath) {
  IMMDevice* dev = nullptr;
  HRESULT hr = (wcscmp(deviceId, L"--default") == 0)
    ? en->GetDefaultAudioEndpoint(eRender, eConsole, &dev)
    : en->GetDevice(deviceId, &dev);
  CHECK(hr, "get endpoint");
  IAudioClient* client = nullptr;
  CHECK(dev->Activate(__uuidof(IAudioClient), CLSCTX_ALL, nullptr, (void**)&client), "Activate");
  WAVEFORMATEX* fmt = nullptr; client->GetMixFormat(&fmt);
  CHECK(client->Initialize(AUDCLNT_SHAREMODE_SHARED, AUDCLNT_STREAMFLAGS_LOOPBACK, 5000000, 0, fmt, nullptr), "Initialize");
  IAudioCaptureClient* cap = nullptr;
  CHECK(client->GetService(__uuidof(IAudioCaptureClient), (void**)&cap), "GetService");

  FILE* f = fopen(outPath, "wb");
  if (!f) { fprintf(stderr, "cannot open %s\n", outPath); return 2; }
  writeWavHeader(f, fmt, 0);
  uint32_t dataBytes = 0;
  client->Start();
  ULONGLONG endTick = GetTickCount64() + (ULONGLONG)(seconds * 1000.0);
  while (GetTickCount64() < endTick) {
    UINT32 packet = 0; cap->GetNextPacketSize(&packet);
    if (packet == 0) { Sleep(5); continue; }
    BYTE* data = nullptr; UINT32 frames = 0; DWORD flags = 0;
    if (FAILED(cap->GetBuffer(&data, &frames, &flags, nullptr, nullptr))) break;
    uint32_t bytes = frames * fmt->nBlockAlign;
    if (flags & AUDCLNT_BUFFERFLAGS_SILENT) { std::vector<BYTE> z(bytes, 0); fwrite(z.data(), 1, bytes, f); }
    else fwrite(data, 1, bytes, f);
    dataBytes += bytes;
    cap->ReleaseBuffer(frames);
  }
  client->Stop();
  fseek(f, 0, SEEK_SET); writeWavHeader(f, fmt, dataBytes); fclose(f);
  printf("{\"ok\":true,\"bytes\":%u,\"sampleRate\":%lu,\"channels\":%u,\"bits\":%u}\n",
         dataBytes, (unsigned long)fmt->nSamplesPerSec, fmt->nChannels, fmt->wBitsPerSample);
  cap->Release(); client->Release(); CoTaskMemFree(fmt); dev->Release();
  return dataBytes > 0 ? 0 : 1;
}

int wmain(int argc, wchar_t** argv) {
  if (argc < 2) { fprintf(stderr, "usage: --list | <deviceId|--default> <seconds> <out.wav>\n"); return 2; }
  CHECK(CoInitializeEx(nullptr, COINIT_MULTITHREADED), "CoInitializeEx");
  IMMDeviceEnumerator* en = nullptr;
  CHECK(CoCreateInstance(__uuidof(MMDeviceEnumerator), nullptr, CLSCTX_ALL, __uuidof(IMMDeviceEnumerator), (void**)&en), "CoCreateInstance");
  int rc;
  if (wcscmp(argv[1], L"--list") == 0) rc = listEndpoints(en);
  else if (argc >= 4) rc = capture(en, argv[1], _wtof(argv[2]), narrow(argv[3]).c_str());
  else { fprintf(stderr, "capture needs <deviceId> <seconds> <out.wav>\n"); rc = 2; }
  en->Release(); CoUninitialize();
  return rc;
}
