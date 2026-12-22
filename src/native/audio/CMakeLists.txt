# Build the native WASAPI loopback helper (plan 3.2). Produces a standalone
# console executable placed under resources/native so the main process can
# invoke it as a helper process. Windows + MSVC only.
cmake_minimum_required(VERSION 3.20)
project(wasapi_loopback LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(wasapi_loopback wasapi_loopback.cpp)
target_link_libraries(wasapi_loopback ole32)

if (MSVC)
  target_link_options(wasapi_loopback PRIVATE "/ENTRY:wmainCRTStartup")
endif()

set_target_properties(wasapi_loopback PROPERTIES
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}/../../../resources/native")
