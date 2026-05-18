# クラス図

---

## 図1: データモデル・サービス層

```mermaid
classDiagram
    direction TB

    class GrowthRecord {
        +Number id
        +Date date
        +Number weightKg
        +String notes
        +Date createdAt
        +Date updatedAt
    }

    class Photo {
        +Number id
        +Number recordId
        +ArrayBuffer data
        +String mimeType
        +Number sizeBytes
        +Date createdAt
    }

    class Profile {
        +Number id
        +String name
        +Date birthDate
        +Date updatedAt
    }

    class OhagiDatabase {
        +Table records
        +Table photos
        +Table profile
        +version(Number n) void
    }

    class RecordService {
        +getAll() List
        +getById(Number id) GrowthRecord
        +getByPeriod(String period) List
        +create(Object data) Number
        +update(Number id, Object data) void
        +delete(Number id) void
    }

    class PhotoService {
        +getByRecordId(Number id) List
        +getById(Number id) Photo
        +getAllPhotoIds() List
        +create(Number id, ArrayBuffer data, String type) Number
        +delete(Number id) void
        +deleteByRecordId(Number id) void
        +toObjectURL(Photo photo) String
    }

    class ProfileService {
        +get() Profile
        +save(Object data) void
    }

    GrowthRecord "1" --> "0..*" Photo : has

    OhagiDatabase *-- GrowthRecord : stores
    OhagiDatabase *-- Photo : stores
    OhagiDatabase *-- Profile : stores

    RecordService --> OhagiDatabase : uses
    PhotoService --> OhagiDatabase : uses
    ProfileService --> OhagiDatabase : uses

    RecordService ..> GrowthRecord : returns
    PhotoService ..> Photo : returns
    ProfileService ..> Profile : returns
    RecordService --> PhotoService : delegates delete
```

---

## 図2: ストア・ユーティリティ層

```mermaid
classDiagram
    direction TB

    class useRecordStore {
        +List records
        +Boolean isLoading
        +String period
        +fetchRecords() void
        +addRecord(Object data) void
        +updateRecord(Number id, Object data) void
        +deleteRecord(Number id) void
        +setPeriod(String period) void
    }

    class useProfileStore {
        +Profile profile
        +Boolean isLoading
        +fetchProfile() void
        +saveProfile(Object data) void
    }

    class useUIStore {
        +Object toast
        +Object confirmDialog
        +Number activePhotoId
        +showToast(String msg, String type) void
        +showConfirm(String msg, Function cb) void
        +openPhoto(Number id) void
        +closePhoto() void
    }

    class imageCompressor {
        +compressImage(File file) File
    }

    class validators {
        +validateWeight(String val) String
        +validateProfile(Object data) Object
    }

    class dateUtils {
        +formatDate(Date d) String
        +formatDateTime(Date d) String
        +filterByPeriod(List records, String period) List
    }

    useRecordStore --> RecordService : calls
    useRecordStore --> PhotoService : calls
    useProfileStore --> ProfileService : calls

    note for useRecordStore "RecordService と PhotoService は\n図1を参照"
    note for useProfileStore "ProfileService は図1を参照"
```

---

## 図3: コンポーネント関係

```mermaid
classDiagram
    direction TB

    class AppLayout {
        +render() JSX
    }
    class BottomNav {
        +String currentPath
        +render() JSX
    }
    class HomePage {
        +render() JSX
        -loadLatestData() void
    }
    class RecordFormPage {
        +String mode
        +String id
        +render() JSX
        -handleSubmit() void
    }
    class TimelinePage {
        +render() JSX
        -handleDelete(Number id) void
        -handleEdit(Number id) void
    }
    class GraphPage {
        +render() JSX
    }
    class PhotoGalleryPage {
        +render() JSX
        -handlePhotoDelete(Number id) void
    }
    class ProfilePage {
        +render() JSX
    }
    class WeightChart {
        +List records
        +String period
        +render() JSX
    }
    class PhotoPicker {
        +Function onPhotosSelected
        +Number maxCount
        +render() JSX
        -compress(File file) void
    }
    class PhotoModal {
        +Number photoId
        +GrowthRecord record
        +Function onDelete
        +Function onClose
        +render() JSX
    }
    class WeightInput {
        +String value
        +Function onChange
        +String error
        +render() JSX
    }

    AppLayout *-- BottomNav : contains

    RecordFormPage *-- PhotoPicker : contains
    RecordFormPage *-- WeightInput : contains

    TimelinePage ..> useRecordStore : uses
    GraphPage *-- WeightChart : contains
    PhotoGalleryPage *-- PhotoModal : opens

    HomePage ..> useRecordStore : uses
    HomePage ..> useProfileStore : uses

    note for AppLayout "useRecordStore / useProfileStore / useUIStore は\n図2を参照"
```
