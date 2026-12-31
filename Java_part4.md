## Day255
#### 學習重點 : 關於使用者 - 管理員/賣家後台設計JPQL
- Query設計 ⭐⭐⭐
    - 由於在設計面板時，需要搜尋「待送貨訂單、營業總額...」等需要客製化SQL的動作，但由於我對SQL沒有很熟，所以請AI幫我了一下下w。
    - 而Query有一個需要注意的是 :  COALESCE、SUM的搭配。
    ```sql=
    COALESCE(SUM(o.quantity * m.price), 0.0)
    ```
    - 上面這段在定義的就是遍歷所有order中的quantity以及其merchandise的價格，並做乘積，那如果沒有找到，就會使用預設值"0.0"。
- 實作JPQL ⭐⭐⭐
    - 透過上述的兩個動作可以實現下列JPQL : 
    ![螢幕擷取畫面 2026-09-12 225943](https://hackmd.io/_uploads/r1XRGx7YGg.png)
    
## Day256
#### 學習重點 : 關於使用者 - 管理員/賣家後台設計Service結合前端UI
- 如何設計Service連接Controller？ ⭐⭐⭐⭐
    - 由於我設計了兩種DTO形式（Admin、Seller），因此在Controller設計getDashboard時，一個做PreAuthorize驗證ROLE_ADMIN，另一邊接收User直接進Service（因為人人都可以是Seller）。
    - 因此Service的getDashboard會有兩個形式，Dao也要有兩種版本 : ADMIN取得全域資訊、Seller取得區域資訊，因此Seller需要加一個 `WHERE user = :user...`，或者使用約定大於配置的函式聲明方式，加上 `AndOwner..(User user)`。
- Service設計 ⭐⭐⭐
    - 利用DTO加上 `@Builder`，可以更好的建立DTO。
    ![image](https://hackmd.io/_uploads/H1roQVEYfg.png)
    ![image](https://hackmd.io/_uploads/SJjn7NNYfx.png)
- UI設計 ⭐⭐
    - 這邊就請AI幫我結合兩種API形式的UI
    ![image](https://hackmd.io/_uploads/B1dE44EFGx.png)

## Day257
#### 學習重點 : 關於DTO - 使用mapStruct來轉換資料.1
- 關於MapStruct ⭐⭐⭐⭐⭐
    - 先說它與 `BeanWrppaer、PropertyDescriptor` 的差異 : 
        - BeanWrapper與PropertyDescriptor組合 : **使用Reflection**，不斷在 **Runtime時期** 取得Field資訊。
        - MapStruct : **在Compile時期**，根據Objects（source/target）之間的getter/setter做Mapping，可以自行設定ignore來忽略敏感資訊，防護資安。
        - 可以看出MapStruct省下了反射的動作，讓DTO與Entity之間轉換速度大增。
        - 且由於是在Compile時期，因此型別問題會直接報錯。
    - 它是一個Interface，而mapStruct會根據我們設定的Mapper annotation來自動生成一個 `XXXMapperImpl` 的實作類別，也是透過這樣的方式做映射。
- 實際操作MapStruct ⭐⭐⭐
    - 在這邊要注意的點是 : `MapStruct與Lombok` 的協同關係。
    - 由於MapStruct需要使用getter/setter，因此若有使用lombok的 `@Getter/@Setter` 註解，則需要讓maven配置時，將lombok置於mapstruct上面搶先啟動，同時還需要有lombok與MapStruct的橋接器。
    ```xml=
    <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-compiler-plugin</artifactId>
        <version>3.13.0</version>
        <configuration>
            <source>${java.version}</source>
            <target>${java.version}</target>
            <annotationProcessorPaths>
                <path>
                    <groupId>org.projectlombok</groupId>
                    <artifactId>lombok</artifactId>
                    <version>${lombok.version}</version>
                </path>
                <path>
                    <groupId>org.projectlombok</groupId>
                    <artifactId>lombok-mapstruct-binding</artifactId>
                    <version>${lombok-mapstruct-binding.version}</version>
                </path>
                <path>
                    <groupId>org.mapstruct</groupId>
                    <artifactId>mapstruct-processor</artifactId>
                    <version>${org.mapstruct.version}</version>
                </path>
            </annotationProcessorPaths>
        </configuration>
    </plugin>
    ```
    - 除了plugin的設定，dependency也要引入mapStruct : 
    ```xml=
   <dependency>
        <groupId>org.mapstruct</groupId>
        <artifactId>mapstruct</artifactId>
        <version>${org.mapstruct.version}</version>
    </dependency>
    ```
    - properties也要設定好version : 
    ```xml=
    <properties>
        <!-- ...省略... -->
        <org.mapstruct.version>1.6.3</org.mapstruct.version>
        <lombok-mapstruct-binding.version>0.2.0</lombok-mapstruct-binding.version>
    </properties>
    ```

## Day258
#### 學習重點 : 關於DTO - 使用mapStruct來轉換資料.2
- 實際設計Interface ⭐⭐⭐⭐⭐⭐
    - 我們可以透過加註 `@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)` 來設計一個轉換DTO的Bean（因為設定ComponentModel為Spring，所以產生實作檔時會自動加上`@Component`）
    - 接著可以設計method接收source與target，其中target要加上　`@MappingTarget` 讓實作檔產生時，使用其setter來設定。
    - 若沒有加上註解，則mapStruct將其視為source並new出新的entity設定後回傳。
    - 而我們也可以利用 `@Mapping` 來設定ignore欄位，以下是完整Interface架構 : 
    ![image](https://hackmd.io/_uploads/ry9wqILYfl.png)
    - 而前往自動產生的實作檔如下 : 
    ![image](https://hackmd.io/_uploads/HJ1O9IIKGx.png)
    - 由於目前的UpdateRequest並沒有password等資訊，因此生成時，不會採取Mapping註解的動作（但Mapping還是加上去比較符合正確資安意識）。
- 應用於Service ⭐⭐
    - 接著就可以替換原本的BeanWrapper寫法啦～
    ![image](https://hackmd.io/_uploads/rkQd9ILFMe.png)

## Day259
#### 學習重點 : 關於商品 - 套用mapStruct用於編輯商品資訊
- 設計端點 ⭐⭐⭐⭐⭐
    - 首先先來設計 `[PATCH] /prod/{merchandiseId}`，透過該端點我們可以編輯商品的資訊 : `name、price、stock、description`。
    - 因此我們可以透過mapStruct加註 `nullProperty...IGNORE` 來忽略null欄位！
    - 但這邊要注意的是 : 使用primitive type，像是float、int等，就算前端沒填入，也**會被Java自動填入** `0.0f`、`0`，因此我們應該要包裝成 `Float、Integer` 來**避免沒填入卻被歸零的風險**。
    - 而在Controller則是需要先針對merchandiseId與User做驗證，確認該使用者是否能訪問資源。
- 實際實作 ⭐⭐
    - 底下是邏輯 : 
    ![image](https://hackmd.io/_uploads/rJKMejwtfe.png)
    ![image](https://hackmd.io/_uploads/HJcXeswKMl.png)
    ![image](https://hackmd.io/_uploads/Sy54xiDFze.png)
    - 再來是成果展示 : 
    ![image](https://hackmd.io/_uploads/BklLeoPFMl.png)

## Day260
#### 學習重點 : Swagger API建立
- Swagger API是甚麼？ ⭐⭐⭐
    - 簡單來說Swagger就是整合了專案中的api端點，變成一個文檔，供其他人使用，並提供路徑參數、RequestBody等設定以及範例。
    - 底下是我引入Swagger API dependency以及實際成果的圖 : 
    ![image](https://hackmd.io/_uploads/rJAEnbYKzx.png)
    - 我有順便更改了一些API路徑，使其更符合RESTful API的風格！
    - 由於今天比較忙，明天再來詳細探究這個東西吧！

## Day261
#### 學習重點 : Swagger API的authorize問題與解決
- 如何設置Swagger的authorize？ ⭐⭐⭐⭐
    - 一般情況下，Swagger在測試我們提供的API端點時，不會特別特別在Headers放Authorization的JWT token，因此這需要我們自行設定。
    - 我們會加入一個 `OpenApiConfig`，其中設定關於驗證的機制方案。
    ![image](https://hackmd.io/_uploads/SyYIcA9YMg.png)
    - 先向OpenAPI註冊一個components，標題為 `BearerAuth` 的驗證機制。接著指定要使用SecurityScheme.HTTP的方式，格式為JWT，且前綴會加上bearer。
    - 透過上述指定，到時候放入token就會根據 `Authorization: <scheme> <credentials>` 的方式去做存取！
- 成果展示 : ⭐⭐⭐ 
    - 在Swagger UI就會看到以下成果啦～
    ![image](https://hackmd.io/_uploads/SJmujC9KMx.png)
    ![image](https://hackmd.io/_uploads/SyAij0ctGl.png)

## Day262
#### 學習重點 : Response Code Enum最後完善、邏輯完善
- ResponseEnum的完善 ⭐⭐⭐⭐
    - 由於原本的Response Code大多都是Hardcod在Service當中，現在我將其完全抽離出來完整橫跨專案整體。
    - 同時在Response類中設計 
    ```java=
    public static <T> Response<T> of(ResponseEnum re);
    public static <T> Response<T> of(ResponseEnum re, T data)
    ```
    - 利用static factory可以多載建構式，我順便留了null data的設計，擴充Response code的靈活性！
- 邏輯完善 ⭐
    - 一般來說賣家不能夠新增自己的商品進自己的購物車，因此我在Service中加入了id檢查！
        - 原本是想針對「賣家不能新增自己的商品進自己的購物車」這件事作為PreAuthorize做資源攔截，但後來想想這樣要重複查兩次DB，且逾越PreAuthorize的職責（權限控制），因此選擇放入Service。

## Day263
#### 學習重點 : 針對超賣問題新增Retryable、樂觀鎖例外處理
- 超賣解決 ⭐⭐⭐⭐⭐⭐
    - 當兩個使用者同時下訂同個商品，可能會發生 **資源不足** 的問題，此時我們可以利用樂觀鎖加註Version的方式，看誰先搶到更新商品的Version，並讓沒搶到鎖的使用者rollback。
    - 但上述方式需要修正的情況在於 ➞ **當資源充足時**，兩人同時下訂，也會遇到Version衝突，此時某一方 **會被迫rollback**！但明明資源充足，應該兩人都可以順利下訂。
    - 因此我們需要設計retry，讓訂單送出時遇到的version問題不會因為一次衝突就馬上rollback，此時可以用Spring提供的 `@Retryable` 來設定嘗試次數...。
    ![image](https://hackmd.io/_uploads/r10tXWpYGx.png)
    - ❗注意 : createOrder的Version衝突例外是在 **整個事務結束後要commit上去時發生**，因此若Retry是內層而Transactional是外層，則commit時，Retry不會接收到例外，因此 **要注意階層關係**，所以我將Retry移至Controller層面做為外層處理。
- 樂觀鎖例外處理 ⭐
    - 我也在ExceptionHandler中攔截了 `ObjectOptimisticLockingFailureException`，讓衝突發生且Retry過後，可以正確回應前端的狀態！
    ![image](https://hackmd.io/_uploads/rJyZr-6Kfl.png)

## Day264
#### 學習重點 : 例外處理 - ErrorCodeEnum新增、ErrorCode介面化
- ErrorCode的修正與介面化 ⭐⭐⭐⭐⭐⭐⭐
    - 原本我的ErrorCode設計成像下方這樣 : 
    ```java=
    public enum ErrorCode{
        USER_NOT_FOUND(3001, "UserNotFoundError"),
        // ...
    }
    ```
    - 接收code、msg，但這就造成我需要在ExceptionHandler中比對各種errorCode再回傳不同HttpStatus，造成冗長的if-else語法，像下面那樣 : 
    ![image](https://hackmd.io/_uploads/HkV0oKAKzl.png)
    - 因此我設計將ErrorCode抽離成介面 : 
    ```java=
    public interface ErrorCode{
        String getErrorMessage();
        HttpStatus gethttpStatus();
    }
    ```
    - 並設計不同Exception的enum去實作ErrorCode，如 : `BusinessLogicErrorCode`、`ResourceErrorCode`，在其中定義例外訊息、狀態碼 : 
    ![image](https://hackmd.io/_uploads/r1vYjFAFzl.png)
    - 接著在Exception類別中建構式接收其enum，最後就可以在Handler輕鬆攔截並處理啦~
    ![image](https://hackmd.io/_uploads/HJIF2K0KGg.png)
    - 設計private方法接收ErrorCode介面並取得資訊
    ![image](https://hackmd.io/_uploads/Bkwr2t0KMl.png)
    - 攔截處理即可傳入「**有實作ErroCode介面**」的ExceptionEnum！
    ![image](https://hackmd.io/_uploads/H1g_3YCYzg.png)
    - 後來發現這種抽離功能，固定邏輯，只針對資訊上的更新就是所謂的OCP原則！

## Day265
#### 學習重點 : 使用者資料管控-電商系統實作（Part-3結業式🥳）
- 前言 ⭐⭐⭐
    - 算是把專案Part-3的部分完結啦～其實我本來考慮在這邊完結整個專案，但後來思考過後，我覺得可以再延伸一個Part-4，預計會針對單元測試、WebHook、Redis等方向來前進，但在這之前，先讓我來總結一下本次Part-3的學習心得！
    - 我打得不多，因為手好酸ww。
- Security、Schedule兩大元件的學習 ⭐⭐⭐⭐⭐⭐⭐
    - 藉著Part-3專案，我也跟著參加了IT鐵人賽的活動，雖然寫得很爛ww，但至少讓我重拾原本認真寫筆記的心態！
    - **Schedule的歷程** : 
        - 這條路很長，我從原生排程一路到Spring的Schedule，自己設計ThreadPoolConfig，到後來的Async設計，最後實作出自己的「**自動刪除未付款過期訂單**」，這也是Part-3第一個功能！
    - **Security的歷程** : 
        - 這條路更長ww，從Servlet到Controller其中經歷各種轉接的FilterChain，我算是一個個順過，而當然最終目的就捨棄自己的切面驗證，轉而使用更外層的Spring Security。
        - 最後也自己設計的Jwt的STATELESS驗證，以及配合Spring規定的UserDetails介面來實現統一格式。
        - 同時我也設計了Evaluator的分散式設計搭配Checker做驗證，擴充hasPermission的可用性！
    - 這邊我覺得最好玩的就是怎麼去解決兩個元件結合後的系統本人的驗證問題，是要給Role還是直接Bypass？
- 專案功能完善 ⭐⭐⭐⭐⭐⭐⭐⭐
    - 儘管這邊開始就沒有特定主題了，但我還是針對每個Entity著手完善詳細功能 : 
        - 購物車 : 新增/減少/清空
        - 訂單 : 取消
        - 商品 : 編輯內容細項
        - 通知 : 已讀
        - 分類 : 目錄
        - 使用者 : 個人資料寫入/更新、後台面板設計
        - 例外處理 : 完善例外、解耦
    - 其中我印象深刻的是在「Transational」跟「Lazy加載」的OSIV交互關係上，這邊對我來說超級燒腦ww。
    - 當然還有像是PATCH動作、mapStruct等也是很好的資源實作認識！
- 未來的想法 : ⭐
    - 我想，在進入Part-4最終收尾之前，我可能會先嘗試不同方向的學習路途，像是Oracle的題目練習(像OCA、OCP等)、Minecraft插件的設計(想做很久了owo)
    - 在最後100天嘗試換條路走走看！我應該會留30天來進行Part-4！

## Day266
#### 學習重點 : Part-4專案前的規劃、Oracle的考題練習
- 規劃 ⭐⭐⭐
    - 最近接了一些事務所以有點小忙.w.，所以在Part-4前我想分成兩個階段，一個是Oracle的題庫練習，另外一個是Minecraft插件的設計！
    - 而我應該會優先把Oracle題目練習好，這樣之後就可以去考證照了w，雖然證照聽說很花錢，但我還是打算試試看，畢竟學Java這麼久感覺得有個憑證才有成果。
    - 再來是Minecraft的插件，我打算花一個月來好好學好怎麼做插件，可能會做出一個小功能出來owo？
- Oracle題目分類 ⭐⭐⭐
    - 今天先不練習，因為我想去找書來看看(雖然很討厭看書w，我稍微整理了有關Oracle公司所提供的考試項目 : 
        - **Foundation** : 基本Java語法
        - Asscociate/SCJA/**OCA** : 物件導向語法、API使用（像String、ArrayList、Exception等）
        - Professional/SCJP/**OCP** : 至於OCP則會傾向Collection、Stream API、Concurrent還有Lambda、泛型等比較進階的設計。 
        - Expert/SCJE/**OCE** : 這個就超進階了，比較偏系統架構的設計，先不考慮w。
    - 我應該會從Foundation/OCA開始，基本上都使以Java SE為主，而題型會因版本不同而有差異，但我應該都會練練。

## Day267
#### 學習重點 : Java Foundation架構
- Java 簡介與環境基礎 ⭐⭐⭐
  - **核心觀念**：JVM / JRE / JDK 的關係與跨平台原理（Write Once, Run Anywhere）。
  - **程式結構**：基本 `main` 方法入口與編譯指令 (`javac` 轉為 Bytecode，`java` 執行)。
- 資料型別與運算子 ⭐⭐⭐⭐
  - **八大基本型別Primitive Types**：`byte`, `short`, `int`, `long`, `float`, `double`, `boolean`, `char`。
  - **運算與輸入**：算術/邏輯運算子優先權、`String` 基本操作，以及用 `Scanner` 讀取輸入。
- 流程控制 ⭐⭐⭐⭐
  - **條件判斷**：`if-else`、三元運算子、`switch-case`。
  - **迴圈結構**：`for`、`while`、`do-while` 走訪，以及 `break` / `continue` 的跳轉控制。
- 物件導向與基本 API (OOP & Basic APIs) ⭐⭐⭐⭐⭐
  - **OOP 核心**：類別 (Class)、物件 (Object)、建構子 (Constructor) 與封裝 (`private`)。
  - **資料集合與例外**：一維/多維陣列、`ArrayList` 基礎操作，以及 `try-catch` 例外處理。

## Day268
#### 學習重點 : Java Foundation測驗.1
- 測驗內容 ⭐⭐
    - 今天我去Oracle官網看Foundations第一課Explorer的課程，想說先試試看測驗，再看需不需要從頭開始學，結果好像蠻輕鬆就拿100分的ww，但我還是整理了一些比較好玩的問題 : 
    ![image](https://hackmd.io/_uploads/BkYRwGNqfe.png)
- switch的fall-through與case
    - 雖然都有概念了拉，但還是再複習一下！
    - 若多個case導向的statement相同，其實可以合併為 : 
    ```java=
    switch(variable){
        case 1: case 2: case 3:
            // ... statement
            break;
    }
    ```
    - 當然也可以用Java 14引進的 `case 1,2,3 ->` 的語句，但先用傳統的即可！
    - 而要注意的是switch的fall-through問題 : 
    ```java=
    switch(variable){
        case 1:
            // ...statement
        case 2:
            // ...statement
            break;
    }
    ```
    - 若case 1符合，但沒有break，則執行完statement，後續會繼續執行且「**無視條件**」，因此case 2也會被執行。
- 關於Helidon、OCI ⭐⭐
    - 我看Oracle一直推自己家的Java微服務框架Helidon，但生態系好像蠻小的ww
    - 關於跟OCI（Oracle Cloud Infrastructure）可能要再研究一下ouo。

## Day269
#### 學習重點 : Java Foundation測驗.2
- 測驗心得 ⭐⭐⭐⭐
    - 今天正式來測驗Java的Foundation題目，一樣是從Oracle官網上找的，也成功取得100分的成績，感覺我可以來挑戰看看OCA、OCP的題目ww，只是好像要買模擬題，所以我還在想。
    ![image](https://hackmd.io/_uploads/r1EcwLB5fe.png)
    - 今天一樣是遇到switch的時候有特別思考了一下，要注意的點在於 : 
    ```java=
    switch(variable){
        case 1 -> // ..statement
        case 2 -> // ..statement
    }
    ```
    - 如果沒加上default，則為一般陳述句，不回傳，通過編譯。
    - 然而若為Expression，將switch的結果回傳，則需要加上default確保switch有回傳值！

## Day270
#### 學習重點 : Java OCA測驗.1
- 測驗整理 ⭐⭐⭐⭐
    - 今天到enthuware的網站上找到了一些OCA模擬題來寫（測驗10題，有錯一題owo），應該之後會來買他們官網的模擬題集合來寫寫看！
    - 而我今天有遇到幾個不錯的題目 : 
- 關於interface的繼承與default問題 ⭐⭐
    - 底下是範例 : 
    ```java=
    public interface A{
        public default String getAddress(){
            return "...";
        }
    }

    public interface B extends A{
        public default String getAddress(){
            return "。。。";
        }
    }

    public class C implements A, B{}
    ```
    - 當我有兩個介面，且B繼承A時，C類別是可以同時實作AB父子介面的！
    - 「當我用C物件呼叫getAddress會怎樣？」
        - JVM執行程式時，會以子介面優先父介面的條件，因此會選擇使用B的default。
    - 「當C實作的兩個介面沒有繼承關係，但兩介面又有同名函式呢？」
        - 此時JVM會報錯，因為不知道要用or覆寫哪個介面！
- 關於Java針對成員變數的primitive type未初始化時的動作？ ⭐⭐⭐⭐⭐
    - boolean : 未初始化時，則 **分配false** 給它。
    - numeric type : **一律給予0**（包含char）
    - object : 給予null
    - 所以當我 `boolean[] ba = new boolean[10]` 時，ba中的每個元素由於未被初始化，因此一律設為false！
    - 注意⚠️，若是在「**函式**」中未初始區域變數，不會像成員變數那樣被Java自動設定預設值，而是直接編譯報錯！
- 關於main進入口的設定 ⭐⭐⭐
    - 若我寫 `public static Long main(String[] args){return 10L;}`
    - 上述是 **Compile正確，Runtime錯誤** : 
        - 在編譯時期，main只會被當作一般靜態函式做處理，因此不會出錯。
        - 但到了Runtime，JVM會因為找不到 `public static void main(String[] args)` 的函式進入口，而噴出 `NoSuchMethodError` 的錯誤。

## Day271
#### 學習重點 : Java OCP測驗.1
- 前言 ⭐⭐
    - 我已經買了Enthuware的1Z0-829（Java SE 17）模擬題owo，但我不知道貼上來當作筆記會不會有著作權的問題？ 所以我只會分享我的錯題修正重點，其他就不放上來了！
    - 雖然買了之後才發現好像應該要買Java 21 or 25的w，但買了就買了，先練完再說！
- 測驗修正重點 : ⭐⭐⭐⭐⭐⭐⭐⭐
    - Record的特性 : 
        - record類別會生成 `final類別、final成員、getter、覆寫Object`，注意getter生成時不會加上 `get`，而是直接以成員名稱命名。
        - **不允許自行宣告實例成員**，但可以設計「實例函式、靜態成員、靜態函式」
        - 允許實作介面，但不允許繼承(因為其本身就繼承Record類別)
        - 不能被宣告為抽象Record : `abstract record ...`
        - 可以設計建構子，但建構子參數列為空，只能用於校驗參數 : 
        ```java=
        public Student {
            if (id < 0) throw new IllegalArgumentException();
        }
        ```
    - String的分行 : 
        - 假設我有個String長這樣 : 
        ```java=
        String name = """
                      小八\
                      你好w"""
        ```
        - 其中的 `\` 代表的是 `不要換行`，因此實際print出來會長這樣 : `小八你好w`
    - Lambda的簡寫形式、型別問題 : 
        - 所謂的簡寫就是簡化了「**return、{}、分號**」的動作，如下方展示 : 
        ```java=
        // 兩者都可以
        Predicate<Data> p1 = (d) -> {return d.value>3;};
        Predicate<Data> p2 = (d) -> d.value>3;
        ```
        - 當然可以將 `(d)` 改成 `(Data d)` 這樣的宣告方式，但就是有點多餘拉w。
    - 繼承中，轉型後的成員指向 : 
        - 總結來說，轉型後 : 
            - 呼叫 **實例變數、靜態變數 & 方法** 以「當前型別」為主 -> Reference Type -> 編譯時即決定，不具備多型。
            - 呼叫 **實例方法** 則以「原本型別」為主 -> Actual Object Type -> 經轉型後，還是可以找到源頭，因此為多型特徵。
        - 假設 C繼承B，B繼承A，三者都有i成員跟getI函式，但i的值都不同。
        ```java=
        A o1 = new C();
        B o2 = (B) o1;

        System.out.print(o1.getI()); // o1原本是C，因此呼叫C的getI
        System.out.print(o2.i); // o2.i以當前型別B為主，因此找B的i
        ```

## Day272
#### 學習重點 : Java OCP測驗.2
- 測驗重點 🌟🌟🌟
    - Record的精簡建構子 ⭐⭐
        - 當我們在record中寫下 : 
        ```java=
        public record Test(int id, String name){
            public Test{
                this.id = id;
            }
        }
        ```
        - 是不合法的，因為record自動生成的final class檔中，就會使用對final int id賦值，若手動賦值就會違反final特性。
        - 但倒是可以這樣做 : 
        ```java=
        public record Test(int id, String name){
            public Test{
                id = id+1;
            }
        }
        ```
        - 因為這只是對「參數」做修改，而不是本身的成員變數。
    - Stream API的intermediate跟terminal ⭐⭐⭐⭐
        - 當我們利用Stream去做事情時，通常會有intermediate及terminal兩種形式。
        - 用直觀的說法 : 
            - `map、filter` 等會回傳Stream，等待繼續操作的屬於intermediate。
            - forEach、toList、findFirst等為terminal（可能是動作、回傳其他型別如Optional、List等）。
        - 而intermediate通常接收function類型的參數，如Function、Predicate等，這種屬於Lazy Evaluation，只會等到terminal敘述才會被觸發。

## Day273
#### 學習重點 : Java OCP測驗.3
- 測驗內容 🌟🌟🌟🌟🌟🌟
    - Java Module的由來 ⭐⭐⭐
        - 在Java 9之前，程式碼通常只會被簡單的分類（ClassPath單純根據路徑找檔案），因此當我宣告public class時，其他檔案都可以access，但有時候我們只希望該類別只被某些類別使用。
        - 在Java 9後，提供了一個module-info.java的模組配置檔，舉例來說 : 我在 `com.example` 路徑下加了module-info.java，等於告訴 `com.example` 底下的所有資料夾的所有類別都屬於「同個模組」。
        - 我可以在module-info.java中使用 :
            - `requires` : 告訴其他要使用 `com.example` 模組的人，使用這個模組依賴甚麼套件。
            - `exports` : 來允許哪些Package可被外界看到。
        - 如果我沒有exports某個類別，就算該類別是public，也只供模組內部使用，這就是所謂的「**強封裝Strong Encapsulation**」
    - Java ClassPath與Module的關係 ⭐⭐⭐⭐
        - 一般我們寫的Spring專案其實都還是維持ClassPath這種無模組化的專案，因為Spring使用大量的「反射機制」，這剛好是模組化專案預設不允許的。
        - 因此Java為了因應多數ClassPath架構，當執行ClassPath架構專案時，會自動將整個專案包裝成一個「Unnamed Module」，做個樣子ww。
    - Sealed Class ⭐⭐⭐⭐⭐⭐⭐
        - 而說到Sealed Class的特性，就剛好跟Module有關，在Sealed Class有個規定 : 
            - 當我有 `public sealed class A permits p2.B{}` 以及 `public final class B extends p1.A{}`，A在package1，B在package2，屬於不同Package，此時就會報錯。
            - 原因在於sealed class所允許的類別繼承動作，只能夠在 : 同模組 or 同package（Unnamed Module）
            - 因此我們可以將 **B移到p1**，或者，將 **A跟B作為同一module做打包**，因為Sealed允許同一module內不同package做繼承。
            - 而B也只能以 `sealed`、`non-sealed`、`final` 之間做修飾。

## Day274
#### 學習重點 : Java OCP測驗.4
- 測驗內容 🌟🌟🌟🌟🌟
    - 關於模組 ⭐⭐⭐⭐⭐
        - 當我原本有一個 `.jar` 檔，供其他公司的人使用，現在我希望將其模組化，但又希望最小化影響他人的程度，我該怎麼做？
        - 假設我有專案有 `org.example.bonds` 以及 `org.example.bonds.analytics` 的 packages。
        ```java=
        module bondanalytics{
            exports org.example.bonds;
            exports org.example.bonds.analytics; 
        }
        ```
        - 在Java的世界中，儘管analytics屬於bonds，但還是會被認為是不同的package，因此若我只exports bonds，而沒有bonds.analytics，則其他公司依賴analytics的部分就會出錯！
        #### 關於opens那回事
        - 由於exports不允許反射機制，因此我不能引入模組內類別後，在執行期存取private成員。
        - 這時候就出現了 opens 的語法，意即「開放該package給大家使用反射機制」。
        ```java=
        module myModule{
            // 開放給特定模組用
            opens org.example.bonds to spring.core;
        }
        ```
        - 當然也可以直接
        ```java=
        open module my.module {
        }
        ```

## Day275
#### 學習重點 : Java OCP測驗.5
- 測驗內容 🌟🌟🌟🌟🌟
    - 關於執行緒 ⭐⭐⭐⭐⭐⭐⭐
        - 先看底下程式碼 : 
        ```java=
        class A extends Thread {
            boolean flag = true;
            public void run() {
                System.out.println("Starting loop");
                while( flag ){ };   
                System.out.println("Ending loop");
            }
        }
        public class TestClass {
            public static void main(String args[]) throws Exception {
                A a = new A();
                a.start();
                Thread.sleep(1000);

            }
        }
        ```
        - 若我在TestClass利用 `a.flag = false` 想要嘗試跳脫執行緒迴圈，會發現執行緒沒有立即反應這個變化！
        - 這是因為「Happens-Before」特性，由於JVM將 `flag=true` 的 **狀態快取** 到了CPU暫存器中，因此就算在TestClass修改 `a.flag`，也不會讓 `a.flag` 立即更新使其跳出迴圈。我們可以針對flag加上 `volatile` 的修飾詞，使其每次被讀取都是直接從主記憶體抓取，**確保資源可見性**！
        - 因此能夠中斷無限迴圈的方式只有 `a.interrupt()`，但要注意在 `sleep`、`wait`、`join` 使用interrupt會出現InterruptedException。

## Day276
#### 學習重點 : Java OCP測驗.6
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟🌟🌟🌟
    - Stream 之 IntStream ⭐⭐⭐⭐⭐⭐⭐
        - IntStream的出現是為了解決 `Stream<Integer>` 的問題。
        - 由於 `Stream<T>` 是處理物件，因此 `一組primitive` 在做運算時都要先做 boxing（`Integer.valueOf`） 再做 unboxing（`intValue`），十分耗資源，而且不支援「**計算**」。
        - 因此Java提供了 `IntStream` 直接使用原生 `int[]` 做存取運算，更加有效率！
        - 而基本的用法如下 : 
            - `.range(startInclusive, endExclusive)` : 接收兩個參數，以step為1生成一組int，開頭包含 & 結尾不包含，回傳IntStream。
            - `.rangeClosed(startInclusive, endInclusive)` : 跟上一個類似，但結尾包含。
            - `.concat(intStream1, intStream2)` : 將兩個int陣列做結合**標記**，**屬於Lazy Evaluation**，等到Terminal才真正意義上將其結合。
            - `.parallel()` : 他會將IntStream以 **多執行緒** 下去做後續動作，因此當我Terminal使用 `.forEach` 時，會分配不同執行緒對IntStream元素做操作（但不保證元素處理順序），其本質上還是IntStream，只是內部在操作時會以多執行緒下去做。
        - 而最後我們還是可以使用 `.boxed` 將其包裝成 `Stream<Integer>`，做後續動作！（裝箱後就失去了IntStream設計的精隨，因此放到最後在裝箱才是真理！）

## Day277
#### 學習重點 : Java OCP測驗.7
- 測驗內容 🌟🌟🌟🌟🌟🌟
    - Interface的定義 ⭐⭐⭐⭐
        - 當我們把 `enum`、`class`、`interface` 塞在interface中，都會隱性加上 `public static`，而若是一般的 `method`，則是加上 `public`。
        - 若要實作method，則需要加上 `default`。而若在method前加上static、private，則必須實作。
        - Interace也能使用變數，會隱性加上 `private static final`，因此宣告時必須賦值。
    - Sealed class巢狀類別的繼承 ⭐⭐⭐⭐⭐⭐
        - 先看以下程式 : 
        ```java=
        public class Test{
            sealed class A{}
            
            non-sealed class B extends A{}
        }
        ```
        - 你會發現，A沒有加上permits關鍵字欸！這是因為當A類別發現沒有permits時，且又在Test內部時，會去看看有沒有同樣在Test類別中的 `final`、`non-sealed`、`sealed` 類別繼承A，若沒有則會報錯，若有則可以通過！
    - Java的指令應該如何下？ ⭐⭐⭐⭐⭐
        - 一般來說Java的指令格式如右 : `java [設定選項] [目標] [主程式入口] [參數]`。
        - 而就一般classpath來說，我們會用 `java -cp . Main` 做為一般的指令，意思是 「根據目前所在資料夾(.)，執行Main」，若Main有用到任何其他class，則從 `.` 開始找。
        - 而我也可以用 `;`(Windows)、`:`(macOS、Linux) 來加大目標範圍，像是 `java -cp .;org.example.jar Main` which means 「掃過目前資料夾以及org.example.jar的class檔」
    - 模組化的封包在一般classpath專案使用會有差嗎？ ⭐⭐⭐⭐⭐⭐⭐
        - Q : 像剛剛的org.example.jar，如果我丟到一般的classpath專案，會怎麼樣？
        - A : 其實不會，Java會自動無視模組化專案中的 `module-info.class`，將其視為一般的jar，因此我們也可以使用 `-cp` 直接執行一個模組化專案！

## Day278
#### 學習重點 : Java OCP測驗.8
- 測驗內容 🌟🌟🌟🌟
    - 關於ExecutorService ⭐⭐⭐⭐⭐⭐⭐
        - 當我們利用 `Executors.newSingleThreadExecutor` 來建立ExecutorService後，我們通常會發送任務，使用 `.submit`，而submit的任務又有幾種 `(Runnable task)`、`(Callable<T> task)`、`(Runnable task, T result)`。
        - 後兩者回傳值都是 `Future<T>`，前者是 `Future<?>`，而最後一個為何要回傳result呢？
            - 一般來說是因為 `做回傳標記`、`丟容器交給Runnable修改後再做為result傳出`。
            - 後者跟Callable還是有稍微不同。Callable通常是在 **內部實例化物件** 做運算後傳出; 而Runnable處理物件再藉著result傳出通常是去修改「**既有**」的物件！
            - 雖然還有一種可能是 **Runnable比較早誕生**，所以才有這種方法出現w。
        - 而我們在使用Callable時，有時候也沒有要用到回傳值，像是 `寄信+invokeAll(Collection<Callable<T>>)`，一次寄出大量信件又不希望獲得回傳值，則可以使用 `Callable<Void>` 來接收，當然，其中的實作最後就顯式 `return null`。
        - 而 `.submit()` 在提交任務時即在背景執行（Eager Execution，無延遲求值）。
        - `Future.get()` 呼叫時，會以 Blocking 卡住主執行緒，等待結果，若在子執行緒發生例外，會在呼叫 get() 時被包裝成 ExecutionException 拋出。

## Day279
#### 學習重點 : Java測驗OCP.9
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟
    - 關於StringBuilder ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
        - 記得在Day199的時候，我就有寫到關於String家族的觀念，但沒有練習操作過StringBuilder的方法，所以今天在練習時就錯了ww。
        - 以下是StringBuilder的常用方法 : 
            - append、insert的綜合參數 : 通常會接收一個 `CharSequence s`，也就是要新增、插入...的字串，接著還有 `start、end` 是去 **切割**「CharSequence」，以上通常是StringBuilder的參數！
            - append : 
                - 基於當前字串，在後方加入字串（CahrSequence s），接著必須給予 `start、end`，一般來說都是 `inclusive to exclusive`。
                - 使用完後，回傳reference，但若 `start小於0、start大於end、end大於s.length` 則拋出 `IndexOutOfBoundsExecption`。
                - 範例 : `StringBuilder("0123456789").append("AAAXXX", 1, 4).toString();` --> `0123456789AAX`。
            - insert : 
                - 基於當前字串，從index為0做Offset，放入要插入之字串（會放在indexOffset **前** 的位置），接著一樣有start、end是切割要插入之字串。
                - 使用完後，回傳reference，但若 `start小於0、start大於end、end大於s.length` 則拋出 `IndexOutOfBoundsExecption`。
                - `Offset小於0或大於整個字串`，則拋出 `StringIndexOutOfBoundsException`。
                - 範例 : `StringBuilder("0123456789").insert(1, "AAAXXX", 0, 3).toString();` --> `0AAA123456789`。
            - replace : 
                - 這邊的start、end則是 **針對主字串本身**，選取一個範圍，替換成我們要的字串。
                - 範例 : `StringBuilder("0123456789").replace(0, 3, "AAAXX").toString();`，將0~2的位置替換成AAAXX。
            - substring : 
                - 回傳String，不會修改原本的StringBuilder，而接收start、end跟replace一樣，是選取範圍，但不做替換，而是 **轉成String後回傳**。
            - replace跟substring若start跟end有誤，則都拋出 `StringIndexOutOfBoundsException`。

## Day280
#### 學習重點 : Java OCP測驗.10
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟
    - 關於Exception ⭐⭐⭐⭐⭐⭐
        - 首先要先理解 `System.out.print` 與 `printStackTrace` 的差別
            - 當我們print出一個例外時，Throwable所覆寫的toString方法是將 `className + message` 印出，因此大概會長這樣 : `exceptionT.MyException: Exception from foo`。
            - 而使用printStackTrace的話，從定義看 : `a complete chain of the names of the methods called, along with the line numbers, is printed`，表示整個源頭跟中間呼叫層都會跑出來。
        - 以上是Exception的印出方式，而接下來我遇到了一題是關於 `Exception` 繼承階層上的catch衝突
            - 當我寫下 : 
            ```java=
            try{
                // ...
            }catch (IOException | Exception e){
                // ...
            }
            ```
            - 則會報錯，原因在於IOEception與Exception存在「**繼承關係**」，此時我們應該選其一。
            - 且我們宣告的 `e` 具有final屬性，因此不能重新指派。

## Day281
#### 學習重點 : Java OCP測驗.11
- 測驗內容 🌟🌟🌟🌟
    - 關於編譯期與執行期 ⭐⭐⭐⭐
        - 先假設一個繼承結構如右 : subclass `D -> C -> B -> A` parent class 
        - 假設我們寫了以下程式 : 
        ```java=
        A a = new C();
        a.sleep();
        ```
        -  左邊的 `A a` 是在編譯期做**靜態宣告**，而右邊的 `new C()` 則會等到**執行期才做記憶體分配的實際型別**。
        -  在編譯期，java只會確認C是否繼承A，且A是否有sleep方法。
        -  若sleep是屬於C，則在編譯失敗（因為編譯期只看的到靜態的A），若sleep屬於A，則根據C是否覆寫，在執行期就以誰寫的來執行。
    -  關於instanceof
        - 在Java中，我想要知道 C跟A是否有「Is-a」的繼承關係，會使用 `instanceof` 來做確認，而instanceof又屬於 `執行期`，因此在instanceof會看物件實際型別為何去判斷。
        - 但在編譯期，若兩物件在繼承結構上沒有交集，則直接錯誤，不會進入執行期。

## Day282
#### 學習重點 : Java OCP測驗.12
- 測驗內容 🌟🌟🌟🌟🌟🌟
    - 關於Pass by value那回事 ⭐⭐⭐⭐⭐⭐⭐
        - Java官方所定義的函式參數傳入方式是Pass by value，而不是Pass by reference。
        - 這點用prmitive type來思考確實很合理。
        - 但當今天傳入的是「物件」，會發現我使用該物件的setter，是能影響到外部物件的。
        - 其實這點在我之前滑脆有思考過，我的想法是 : 
        > 物件所謂的pass by value，其中的value是原物件地址的「一份copy」，因此參數指向的是地址的value，但跟原物件變數是分開的。
        - 上述這段是我當時針對該議題所做的回應，意即我在函式內部，參數存的也是地址，但與外部物件不是同個東西，which means，兩變數所在的記憶體位置是不相同的，只有值是相同，因此當我看到以下程式碼 : 
        ```java=
        public class TestClass{   
            static String str = "Hello World";   
            public static void changeIt(String s){    
                s = "Good bye world";   
            }   
            public static void main(String[] args){     
                changeIt(str);     
                System.out.println(str);   
            } 
        }
        ```
        - s與str指向的值相同，但本身變數存的位置不同。
        - 也因此我改動s不會影響到str，因此輸出不會改變。
        - 當然，如果我使用StringBuilder這種以method去改動物件的成員，那當然可以使輸出有變化，但這就與setter是一個道理了（改動物件內部，而不是值本身）。

## Day283
#### 學習重點 : Java OCP測驗.13
- 測驗內容 🌟🌟🌟🌟
    - 關於Comparator的設計 ⭐⭐⭐⭐⭐
        - 雖然我在Day192有學習過Comparator的設計與概念，但可以再做一次延伸。
        - 要做出比較器會使用 `Comparator.comparing` 的overload
            - `comparing(Function keyExtractor)`
                - 傳入一個 `Function`（如方法參考 `Person::getName`）來抽取要比對的屬性。
                - 但該成員必須要實作Comparable。
            - `comparing(Function keyExtractor, keyComparator)`
                - 傳入 `Function` 抽取成員後，使用自訂比較器 `keyComparator` 進行比對。
                - 如果成員本身沒有實作Comparable，則使用此函式
            - 基本型態有其特殊的比較函式（為避免boxing降低效能）
                - `comparingInt(ToIntFunction<? super T> keyExtractor)`
                - `comparingLong(ToLongFunction<? super T> keyExtractor)`
                - `comparingDouble(ToDoubleFunction<? super T> keyExtractor)`

## Day284
#### 學習重點 : Java OCP測驗.14
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟🌟
    - 淺談CopyOnWriteArrayList的設計邏輯 ⭐⭐⭐⭐⭐
        - 首先它是 `Thread-safe`，但究竟是哪裡Thread-safe呢？
        - 原因在這 : 當我們要針對該類別之物件做 `.add`、`.remove` 時，其內部維護的 `volatile Object[] array` 會複製一份去做更改，操作完後，再將原本變數指向的舊array改指向新array。
        - 且其本身有加上互斥鎖，因此同時間只能有一執行緒取得鎖。
        - 因此不會引發所謂的 `ConcurrentModificationException`。
        - 當然，由於每次更動都要做一次更改，會非常耗效能，因此該類別只適用於「讀多寫少」的情況。
    - CopyOnWriteArrayList的實際測試 ⭐⭐⭐⭐
        - 當我寫以下程式 : 
        ```java=
        public static void main(String[] args) {
            
            List<String> cwa = new CopyOnWriteArrayList<>();
            cwa.add("hello");
            cwa.add("bob");
            
            for (var a : cwa){
                if (a.equals("bob")) cwa.remove(a);
                if (a.equals("hello")) cwa.remove(a);
            }

            System.out.print(cwa);
        }
        ```
        - 若我使用一般的 `ArrayList` 實作，則其中的forEach就會報錯。
        - 然而使用 `CopyOnWriteArrayList` 則會再做remove時，先複製再改指向。
    - CopyOnWriteArrayList原理探究 ⭐⭐⭐⭐⭐⭐⭐⭐
        - 上一點所寫的forEach本質上底層由Iterator去做事，而一般的ArrayList會確保在迴圈時的array完整性，使得無法修改。
        - 然而在 `CopyOnWriteArrayList` 中，當我們開始迴圈，取得Iterator時，Iterator指向的List就是原本的List，跟我們後續作修改的完全無關，它會如實的走完全程。
        - 而我們在其中做的修改，會經歷幾個步驟 : 
            1. 複製陣列
            2. 修改
            3. 立刻改array指向（但Iterator還是指向最初的array）
        - 接著後續的更改就會拿著新的array去做修改。

## Day285
#### 學習重點 : Java OCP測驗.15
- 測驗內容 🌟🌟🌟🌟
    - 關於運算子優先順序與運算元求值順序的獨立性 ⭐⭐⭐⭐⭐⭐
        - 我們都知道運算子有不同的優先級，像是 `*、/` 大於 `+、-`，因此先乘除後加減 : `a + b * c`。
        - 但若a、b、c是取值的函式 : `a() + b() * c()`，這時候Java會嚴格依照 「由左至右取值」，**先取** 得a()，再取b()，最後是c()，**再來才是做先乘除後加減**的動作。
        - 而上述的 **前者取值** 與 **後者的乘除加減** 是兩套系統，互不干涉。
        ```java=
        int s = 5;         
        s += s + mx(s) + ++s; 
        // 可以寫成 s = s + s + mx(s) + ++s
        // 假設mx函式可以使(參數+3)
        ```
        - 上述是一個有點刁鑽的例子，尤其是後面那個++s我一直很疑惑ww，對我來說++s會先做運算更新s，然後其他s就會用新的s去運算，但顯然不是。
        - 真正是我們會先取得s=5，接開始由左至右取值，`s = 5 + 5 + 8 + 6`。
        - 接著等++s執行完，s才會更新成6，但前面早已取值完，因此不影響，進入運算階段。
        - 若要拿著6去做取值的話，可以改寫成 : `s = ++s + s + s + mx(s);`，這樣後面三個運算元都會拿到更新後的s。
        - 總結 : **先做運算元取值，再做實際運算**。

## Day286
#### 學習重點 : Java OCP測驗.16
- 測驗內容 🌟🌟🌟🌟
    - 關於 `?` 與 `Object` 的差別 ⭐⭐⭐⭐⭐⭐
        - 如果我宣告 `List<?>`，跟宣告 `List<Object>`，兩者意義上是表示任何型別，但是在檢查上卻相差巨大。
        - 所謂的 `List<Object>` 在宣告時，表示允許所有類別物件的傳入。
        - 然而 `List<?>` 一般不會用於宣告，原因在於當我宣告 `List<?>`，我對該容器不能做 `.add` 等動作，因為編譯器不知道型別為何，因此一般來說 `List<?>` 會用於參數、接收回傳等「讀」的情景。
        - 而讀出來的型別會被認為是Object，因為我們知道任何型別都繼承自Object，這也是為何有人會把 `List<?>` 跟 `List<Object>` 搞混！
        - 而當我使用 `? extends String`，這樣的方式，最後讀出來就會被認為是String。
        - 因此我可以這樣寫 : 
        ```java=
        List<? extends String> strList = ...;
        for (Sring str : strList){
            ...
        }
        ```
        - 而如果我寫 `? super String`，則是String以上的任何父類都可以。

## Day287
#### 學習重點 : Java OCP測驗.17
- 測驗內容 🌟🌟🌟🌟
    - 關於module系統（JPMS）的引入規則 ⭐⭐⭐⭐⭐
        - 雖然現在Swing、AWT好像已經過時了w，但還是會一些有關module的東西需要理解。
        - module預設引入的唯一例外：`java.base`
            - 在 Java 模組化架構下，只有 `java.base` 是唯一會被 **自動引入** 的模組（eg. `java.lang`、`java.util`...）。
            - 只要類別不屬於 `java.base`，即使它是 Java 官方標準內建的工具，都**必須**在 `module-info.java` 中寫 `requires`。
        - Swing / AWT？
            - 我們知道這兩個算是很早期的Java GUI工具。
            - 而其常見的 Package 像是 `javax.swing` 或 `java.awt`。
        - But... Package 名稱 ≠ Module 名稱
            - 而 `javax.swing` 這種，是所謂的Package，不是Module，因此不能直接做requires（只接收module）。
            - 而Java將GUI相關的套件，都打包在了 `java.desktop` 中，因此只要requires這個就行。
            ```java=
            module my.app {
                requires java.desktop;
            }
            ```
        - 不過要注意 `java.base` 是做「requires」，只是告訴外部該模組依賴哪些模組，因此內部還是得做import。

## Day288
#### 學習重點 : Java OCP測驗.18
- 測驗內容 🌟🌟🌟🌟
    - 關於instanceof的pattern變數作用域 ⭐⭐⭐⭐⭐
        - 我們知道有個語法是 : `if (obj instanceof String s)`，可以直接轉型並宣告變數。
        - 但是！要注意變數名稱重複宣告的編譯問題：
            ```java=
            static void processBase(Base base) {
                A a = null; 
                if (base instanceof A a) {
                    System.out.println(a.power());
                }
                System.out.println("a is " + a);
            }
            ```
            - 原因：`instanceof A a` 中的 `a` 本質上就是一個區域變數（Pattern Variable）。
            - Java 禁止區域變數遮蔽（Shadowing）同一個作用域中已存在的變數名稱。
            - 上面第一行已經宣告了 `A a`，後面的 `instanceof A a` 又想宣告一次 `a`，會引發重複宣告的機制，**無法通過編譯**。
        - Pattern Variable 的特性：
            - pattern變數 `a` 的生命週期只存在於「條件判定為 true」的區塊內部。
            - 若外層沒有宣告 `A a = null;`，但在 `if` 區塊外部呼叫 `System.out.println(a)`，同樣會引發編譯錯誤，因為離開 `if` 範圍後 `a` 就失效了。

## Day289
#### 學習重點 : Java OCP測驗.19
- 測驗內容 🌟🌟🌟🌟
    - 關於Deque的詳細使用方式 ⭐⭐⭐⭐⭐
        - 其實我對Deque已有初步的了解，它具有FIFO/LIFO的特性，且於Java中使用會優於Stack。
        - 但今天要探討的是其中的method差異。
        - 關於Queue的特性 : 
            - `offer`、`add` 都是將element加到rear，而 `poll`、`remove` 則是移除front的element並回傳其值。
            - 而 `add` 在容器空間不足時，會拋出exception，但 `offer` 不會，它會回傳false。
            - 另外 `remove` 在容器為空時會拋出exception，但 `poll` 不會，它會回傳null。
        - 關於Stack的特性 :
            - 具有LIFO特性，操作皆在front/head。
            - `push` 是加到front，`pop` 是從front移除並回傳。
        - 當要查閱前端元素時，`element` 在容器為空時會拋出exception，而 `peek` 則是回傳null。
        - 所謂的First是指front，Last是指rear，由於LIFO特性push跟pop只針對front，因此沒有所謂的pushLast、pushFirst..等等。但由於Deque可以說是雙向佇列，因此有offerFirst、addLast...等等。

## Day290
#### 學習重點 : Java OCP測驗.20
- 測驗內容 🌟🌟🌟🌟
    - 關於virtual call的概念 ⭐⭐⭐⭐⭐⭐⭐
        - 所謂的virtual call意思是指在「Runtime時期根據實際型別做呼叫」以此保證「多型」的樣態。
        - 基本上除了 `private`、`final`、`static`、`constructor` 之外的method，都是以virtual call作為呼叫辦法，相對的，若是上述三種修飾類型則會以 `classical call` 作為呼叫方式。
        - 若我們使用virtual method時，JIT發現該method並沒有被子類覆寫，則會由virtual轉為classical以加速執行速度。
        #### 為何 `private`、`final`、`static` 會是classical？
        - 原因是 : 三者都是在編譯型態就靜態綁定了。

## Day291
#### 學習重點 : Java OCP測驗.21
- 測驗內容 🌟🌟🌟🌟🌟
    - 關於Static Initializer Block ⭐⭐⭐⭐⭐⭐⭐
        - 當我們在一個class中寫下 `static{}`，就是在做靜態初始化。
        - 但究竟靜態初始化是如何運作的呢？
            - 當我們「第一次」呼叫該類別，無論是 `new`、`呼叫靜態成員`，就會以觸發靜態初始化，但後續再呼叫就不會。
            - 而靜態初始化作用是在Runtime時期，當其被載入JVM中時會觸發。
        - 但有些前提不會觸發靜態初始化 : ⭐⭐⭐⭐⭐⭐⭐
            ```java=
            class Parent{
                static String name = "Parent";
                
            }
            class Son extends Parent{
                static final String ID = "final Son";
                static {System.out.println("Son");}
            }
            ```
            - 如果藉著Son去呼叫Parent的成員，那JVM就不會初始化Son，也就不會對Son做靜態初始化。
            - 如果第一次呼叫Son是呼叫 `Son.ID`，則由於 `static final` 的特性，也不會加載Son的靜態初始化，原因是final使變數被在編譯期就固定了！因此不會做初始化。

## Day292
#### 學習重點 : Java OCP測驗.22
- 測驗內容 🌟🌟🌟🌟🌟
    - 關於Module系統（JPMS）的綜合整理 ⭐⭐⭐⭐⭐⭐
        - 之前看過 `exports` 跟 `requires` 的基本用法，但我想針對Module再做一次延伸。
        - 每個Module都必須有自己獨立的資料夾、jar。
            - 一個資料夾底下絕對不能同時塞兩個以上的Module（因為根目錄只能有一個 `module-info`）。
            - 不過！我們可以把不同的Module各自打包成獨立的 `.jar`，再把這些JAR檔全部丟進同一個資料夾，最後把這個資料夾設定到 `module path` 上。
        - Module可以指定Package，也可以指定Service
            - **針對Package**：用 `exports` 匯出、用 `requires` 引入。
            - **針對Service**：用 `provides` 提供實作、用 `uses` 宣告使用。
        - Module是透過Dependency Injection（DI）來連接Service的嗎？
            - Java原生的Module系統 **並沒有使用DI**！
            - 雖然Module確實允許Service consumer去找到Service的實作，但consumer必須自己用迴圈（透過 `ServiceLoader`）遍歷所有實作，再挑出需要的那一個，並不是自動注入的（不像Spring有DI的機制，可以使用Autowired）。
        - Module可以把 `sealed class`（密封類別）匯出給其他Module繼承嗎？
            - `sealed class` 的所有子類別都必須在「同一個Module」裡面！（如果使用unamed module，則必須在「同一個package」裡面）。
            - 因此，就算把 `sealed class` 給 `exports` 出去，外部的class也絕對不能 `extends` 它！

## Day293
#### 學習重點 : Java OCP測驗.23
- 測驗內容 🌟🌟🌟
    - 關於Stream的特性與Comparator ⭐⭐⭐⭐
        - 先看底下的程式碼：
            ```java=
            Comparator<Book> c1 = (b1, b2) -> b1.getGenre().compareTo(b2.getGenre()); // 1
            books.stream().sorted(c1.thenComparing(Book::getTitle)); // 2
            System.out.println(books);
            ```
        - 題目問最後會印出什麼？答案是：未排序過的books！
        - 為什麼沒有排序且改動原本books？
            - Stream **不會修改原始資料**：對Stream呼叫 `sorted()` 只是回傳一個新的Stream參考（which means Intermediate operation，也是我之前學習過的！），原本的 `books` 則不會改動。
            - 缺少Terminal operation：若要「排序」books，則需要使用Terminal operation才會，但Terminal operation也只是產生一個新結果（List、void...），並不會改動原本的books，因此若要使用排序過後的books，只能賦值改指向。

## Day294
#### 學習重點 : Java OCP測驗.24
- 測驗內容 🌟🌟🌟🌟🌟🌟
    - 關於abstract的一些特性 ⭐⭐⭐⭐⭐
        - 「abstract class內部可以有實作method」，意即我們可以在抽象類別中寫下具有 `{}` 區塊的method。
        ```java=
        abstract class Test{
            void Impl(){
                System.out.println("Hello World!");    
            }
        }
        ```
        - 當然，如果有實作，就不能加上abstract修飾該method。
        - 「一般class內部不能有abstract method」，意即不能在一般class中加入抽象方法。
        ```java=
        public class Test{
            abstract void test(); // 報錯！
        }
        ```
        - 而當然，有些修飾詞也會跟abstract method互斥 : 
            - `final` : final會禁止method被覆寫，不適用抽象類別。
            - `private` : 抽象類別要給子類實作，因此不適用。
            - `static` : 屬於編譯期綁定類別，不適用需要實作的抽象方法、多型應用。

## Day295
#### 學習重點 : Java OCP測驗.25
- 測驗內容 🌟🌟🌟🌟🌟
    - 關於Stream的reduce ⭐⭐⭐⭐⭐
        - 這個我之前有學過了，所以就把題目的問題整理一下就好w。
        - 當呼叫不帶初始值的 `reduce((a, b) -> a + b)` 時，回傳型別是 `Optional`。
        - 若filter條件篩除所有元素（如 `a -> a < 0`），reduce會回傳 `Optional.empty()`。
        - 而Optional.ifPresent所確認的是 : 
            - 有值執行傳入的Consumer動作。
            - 若為空，則略過不執行，且不會拋出Exception。
    - 關於JDBC PreparedStatement與executeUpdate機制 ⭐⭐⭐⭐⭐
        - 這題其實我看了很問號ww，但還是紀錄一下好了。
        - 參數綁定規則：
            - PreparedStatement 的參數索引是利用 `?` 作為placeholder，接著利用物件的setter，依照Placeholder的順序設定（從索引1開始）。
            - 設定NULL時，則需使用 `setNull(參數位置, java.sql.Types.型態)`。
        - executeUpdate() 的回傳：
            - 用於執行 `INSERT` / `UPDATE` / `DELETE` 的情況。
            - 其回傳值代表 「**受影響的資料列數**」，並非受影響的欄位數。
            - 成功新增一筆資料，因此 `ps.executeUpdate()` 回傳並印出 `1`。

## Day296
#### 學習重點 : Java OCP測驗.26
- 測驗內容 🌟🌟🌟🌟🌟🌟
    - 關於Java的Unreachable statement ⭐⭐⭐⭐⭐⭐⭐
        - 在Java中，有些statement會被判定成unreachable，導致Compilation Error。
        - 但有些條件是需要仔細看 : 
        ```java=        
        while (false){
            // statement
        }

        // --------------

        for (int i=0; false; i++){
            // statement
        }

        // --------------

        do{
            // statement
        }while (false);

        // --------------

        if (false){
            // statement
        }

        // --------------
        ```
        - 前兩者會發生Error，但後兩者不會。
        - 原因在於 : 
            - `do-while` 本身保證一定可以被reach一次，因此不會報錯。
            - `if` 則是因為JLS（Java語言規範）有個「條件編譯」的規定，當我們寫下 `if(false){}`，javac在編譯時，就不會將該段編譯進 `.class` 中，而這個規定可以供開發者在Debug時，決定是否要「開啟Debug mode」。
        - Debug mode的概念如下 : 
        ```java=
        public class Test{
            public static final boolean DEBUG = false;
            
            public static void main(String[] args){
                if (DEBUG){
                    System.out.print("使用者ID : " + user.getId());
                }
            }
        }
        ```
        - 有時候我們要進行除錯模式，但又不想要上線時要一行一行刪掉除錯程式碼，我們就會利用一個Debug flag來選擇是否進入Debug mode。
        - 當javac看到if(false)時，就不會報錯，而是直接略過。
        - 補充一下 : `while (true){}` 這類型的迴圈（內部又沒有跳脫機制），若在其後續加上程式碼，也會報錯(Unreachable statement)。

## Day297
#### 學習重點 : Java OCP測驗.27
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟🌟
    - 關於Serializable ⭐⭐⭐⭐⭐
        - 當我們想要序列化一個物件時，會在類別的宣告後方加上 `implements Serializable`，然而當類別內部有「**非基本型別**」的成員（which means其他類別），我們要確保該成員也有實作Serializable，才不會發生 `NotSerializableException`。
        - 至於陣列，若是「基本型別陣列、ArrayList」也支援序列化，但若陣列元素是其他類別且未實作序列化，則也會報錯。
    - transient與Serializable的搭配 ⭐⭐⭐⭐⭐⭐⭐
        - 若我們想要某些成員 **不被序列化**，可以加上 `transient` 使其被忽略（static成員也會被忽略，所以不用再加上transient）。
        - 而如果遇到使用「第三方類別成員，且未實作序列化」的情況，但我們又希望保留該成員的狀態，該怎麼辦？
            - 此時可以先將其加上 `transient`，接著再寫兩個method : `private void writeObject(ObjectOutputStream oos)`、`private void readObject(ObjectInputStream ois)`，內部將該成員的個別資料也寫進去序列化資料中。
            - 這兩個method就是 **序列化會使用到的method**，原本是預設，而我們自行實作了，因此JVM在序列化時，就會走我們自訂的這條路（注意，**這不是覆寫**，是讓JVM在執行時，以反射找到Method Signature去執行的）。

## Day298
#### 學習重點 : Java OCP測驗.28
- 測驗內容 🌟🌟🌟
    - 探討修飾子的編譯問題 ⭐⭐⭐⭐⭐
        - 首先要知道的是，一個 `.java` 檔，只允許有一個 `public` 的類別，其餘只能是 `default`，也不能是 `private`、`protected`。
        - 而我們也可以在 `method` 內部宣告 `class`、`enum`、`interface`、`record`，但不能加上access modifiers，因為這屬於「Local Type」，意即該類型只存活於method內部，因此無須加上access modifiers。
    - 關於enum的東西，我有在Day172寫過哩！就先跳過ww。

## Day299
#### 學習重點 : Java OCP測驗.29
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟
    - Unchecked Exception 與 Checked Exception在方法與繼承關係上的問題 ⭐⭐⭐⭐⭐⭐⭐⭐
        - 我們知道在父子類的繼承結構上如果出現以下片段 : 
        ```java=
        class Great {     
            public void doStuff() throws FileNotFoundException{     
            }     
        }  

        class Amazing extends Great {   
            public void doStuff() throws IOException, IllegalArgumentException{   
            }     
        } 
        ```
        - 會出現以下問題 : 
            - 子類拋出了 `IOException` 範圍大於父類拋出的 `FileNotFoundException`，這樣在「編譯期」就會報錯，因為我們必須保證子類的覆寫函式所拋出的Checked Exception範圍必須小於等於父類的同函式（且類型必須隸屬於父類所丟出的）。
        - 而解決方式可以是 : 
            - 使父類Checked Exception部分大於等於子類，或者是子類的小於等於父類。
            - 另外，使子類不拋出Checked Exception也可以，其等於保證該函式不會拋出來，一定是沒有，或者內部處理完。
        - 可以發現 `IllegalArgumentException` 不會出問題，那是因為其繼承 `RuntimeException`，也就是 `Unchecked Exception`，而這個在編譯期可以安穩通過，「編譯期只會受理 `Checked Exception` 的範圍問題！」。
        - 補張圖幫助理解 : 
        ![image](https://hackmd.io/_uploads/BJYWb3n3Gl.png)
        [圖片來源 : Checked and Unchecked Exceptions in Java](https://medium.com/@ahmed.abdelfaheem/checked-and-unchecked-exceptions-in-java-6cb1c9815d32)

## Day300
#### 學習重點 : Java OCP測驗.30
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟🌟🌟
    - 關於Checked Exception在method中的跳脫問題 ⭐⭐⭐
        - 當我在method設下了 `throws XXXException` 的keyword時，表示能從這個method逃脫的只能限定的Checked Exception（與其子類）或者是Unchecked Exception。
    - 關於Map的用法 ⭐⭐⭐⭐⭐⭐⭐⭐⭐
        - 在 `SortedMap` 底下有一個介面叫做 `NavigableMap`，先不考慮它的結構為何，先來看看他的用法。
        #### 關於NavigableMap
        - 首先是他有兩個method，分別為 `pollFirstEntry` 及 `pollLastEntry`，我們知道poll會移除資料，同時回傳其值，因此也蠻好理解的owo。
        - 再來是SortedMap的排序方式，我們知道它是利用Natural ordering或者Key所實作的Comparator來做排序。
            - 但我這邊有點搞混了，假設有三個鍵 : `a`、`b`、`aa`，其所排序的方式應該是先比較開頭，分堆完後，再比較第二個字元，因此排序後應該是 `a -> aa -> b`。
        - 最後是關於View的問題，跟subList一樣，當我切割一個Map得到一個子集合，我操作該子集合，若有改動還是會**影響到原Map**（which means指向還是原Map的部分記憶體）。
        - 而NavigableMap有個method是 `tailMap`，先接收一個Key，表示要從該Key到結尾做為一個Map回傳，而第二個參數是boolean，也就是看要不要「**包含**」該Key啦~（單參數版本的話則是預設為true）

## Day301
#### 學習重點 : Java OCP測驗.31
- 測驗內容 🌟🌟🌟🌟🌟🌟🌟🌟🌟
    - 在Java中的Deadlock（死結）事件 ⭐⭐⭐⭐⭐⭐⭐⭐
        - 其實這件事我好像一直沒有特別認真看待，但好像又很重要ww，先來看看死結是怎麼產生的！
        - 底下是一個情境 : 
        ```java=
        public void run(){         
            synchronized(from){  
                from.setBalance(from.getBalance()-amount);      
                synchronized(to){                
                    to.setBalance(to.getBalance()+amount);     
                }
            }
        }
        ```
        - 假設有兩個執行緒，一個是 `from : a1` 要轉錢到 `to : a2`，一個是 `from : a2` 要轉錢到 `to : a1`，兩者先分別取得 `from` 鎖並執行扣錢後，再來要去取得 `to`，但雙方都握有自己的 `from`，因此就會形成「雙方都在等對方放下鎖」進入 `Deadlock` 環節。
        - 而以上的Deadlock會形成，隱性符合了四個部分 : 
            - Mutual Exclusion : 一個鎖一次只能被一執行緒取得。
            - Hold and Wait : 一方拿著a1不放同時等a2，另一方拿著a2不放同時等a1。
            - No Preemption : 鎖只有等執行緒執行完synchronized區塊後才會釋出。
            - Circular Wait : 形成閉環，`Thread1 -> 等Thread2 -> 等Thread1.....`，有點無窮地回的感覺owo？
        - 只有都符合了這四個部分，才會形成死結！
        - 而要解決這個問題也很簡單，只需要「固定鎖的排序即可」，讓取得鎖的順序固定，就保證排隊可以排到東西啦w。
        - 相對應的，有DeadLock，就有LiveLock，也就是雙方都在禮讓對方，結果反而禮讓又衝突到了（這就跟走路要讓路，結果讓路又撞到一樣）

## Day302
#### 學習重點 : 重回Minecraft Java Plugin的懷抱
- 重回Minecraft Java Plugin的懷抱 ⭐⭐⭐⭐
    - 其實當初促使我學習Java的其中一個原因就是寫麥塊插件ww，而歷經基石的奠定以及框架的設計，我認為我現在對於Java已經算有一定的了解了！
    - 前幾年我在探索插件的時候，是使用Spigot作為核心，然而現今使用Paper好像是個更好的選擇owo，因此我這次會選擇使用Paper來開發！
    - 但在進入Plugin之前我想先好好認識何謂Paper？
    - 早在Paper成為主流之前，Minecraft伺服器經歷了幾個時期 : 
        - **原生Vanilla Server** : 原版的伺服器是不支援plugins的，也就是原味生存伺服器拉～
        - **Bukkit的誕生** : 後來玩家訂定了Bukkit API，定義了伺服器上的功能，後續則有 `CraftBukkit` 作為實作。
        - **Spigot** : 後來Spigot針對CraftBukkit進行了優化，同時結合了BungeeCord奠定了伺服器的興盛。
        - **Paper** : 針對Spigot單一執行緒加載的問題進行優化，改成非同步，優化伺服器效能！
    - 話說我今天光是搞Minecraft Plugin的Gradle build就花了一段時間，所以明天寫完再統整好ㄌ～

## Day303
#### 學習重點 : Minecraft Plugin第一課 : 伺服器啟動與JavaPlugin
- 伺服器啟動 ⭐⭐⭐⭐⭐
    - 記得之前使用spigot時，需要自行建立伺服器，但gradle似乎有提供直接runServer的選項，大幅提升了開發速度！
    - 而基本的伺服器啟動要素則是需要有一個Class繼承 `JavaPlugin`，並覆寫onEnable與onDisable的method
        - 而這其中的緣由就如同main作為程式進入點一樣。**作為一個插件的啟動點**，在 `plugin.yml` 中設定了以下東西 : 
        ```yml=
        main: me.xiaoba.firstPlugin.FirstPlugin
        ```
        - 我們設定了main是指向FirstPlugin這個類別，因此在伺服器啟動時，就會去利用 **反射檢查** 該類別是否繼承JavaPlugin，若是則向上轉型成JavaPlugin，交由Paper去掌控該插件的後續動作。
        - 而原本我們是應該自行去實作 `Plugin介面`，但JavaPlugin幫我們實作好，並建立起插件的骨架，只需專注在啟動與關閉的事件即可。
        - 仔細看可以發現JavaPlugin是個 **抽象類別**，其中留了啟動與關閉尚未實作！
    - 可以發現以上的Plugin類別向上轉型也是一種 **反轉控制** 的經典例子！由伺服器去掌控物件的生命週期owo。
- 成功載入插件與運行Server！ ⭐
    - 示意圖 :
    ![image](https://hackmd.io/_uploads/rkBrsVGaMg.png)

## Day304
#### 學習重點 : Minecraft Plugin第二課 : 事件監聽與註冊
- 何謂事件監聽？ ⭐⭐⭐⭐⭐⭐⭐
    - 所謂的事件係指「遊戲內部的任何動態事件」，與昨天所提及的「啟動、關閉」並非同一種類型，因此啟動關閉也是事件，但不屬於監聽範圍。
    - 而Paper的事件監聽會使用 `Listener` 介面來統一所有事件監聽的實作類別。
    - 當我們建立一個事件的監聽行為，必須有底下步驟 : 
        - **建立事件類別，實作 `Listener` 介面**（可以發現該介面沒有任何抽象方法，因其僅作為標記介面Tagging Interface）
        - 於事件類別內部設計監聽的函式，並掛上 `@EventHandler` 標記為監聽函式。
        - 最後在 `onEnable` 中註冊監聽類別的物件。
    - 了解完上述步驟後可以繼續深入挖掘 : 
        - 對於伺服器啟動時註冊的監聽器，最終都會被PluginManager放進相對應類型的 `HandlerList`，可以注意到，每一個事件的類別開頭都是像底下這樣 : 
        ![image](https://hackmd.io/_uploads/ryF85tXaMe.png)
        - 代表每次註冊的Listener，Manager會根據內部監聽器所監聽的事件，放進相對應的List。
    - 不過其實我很好奇為何監聽類別要自行new給Manager，而不是使用DI直接注入給IoC容器來管理呢？
- 事件實作 ⭐⭐⭐
    - 由於我以前很喜歡玩Hypixel的遊戲，其返回大廳的方式是對紅色床點右鍵，所以我就寫了一個監聽 `PlayerInteractEvent` 的事件，並偵測 `是否是右鍵` 及 `Material是否為RED_BED` 來觸發！
    ![image](https://hackmd.io/_uploads/BJXthF7TGx.png)
    - 接著再到onEnable註冊！
    ![image](https://hackmd.io/_uploads/SJO3ht76Gg.png)
- 話說我今天筆記寫得好嚴肅ww，寫完才發現ww

## Day305
#### 學習重點 : Minecraft Plugin第三課 : GUI介面及點擊事件 - 1
- GUI介面 ⭐⭐⭐⭐
    - 此次學習重點多出自於 : [PaperMC - Menu Type API](https://docs.papermc.io/paper/dev/menu-type-api/)，如果要參考請前往
    - 常玩伺服器的玩家應該知道，伺服器通常都會有選單，而早期在寫選單時，會使用 `Bukkit.createInventory` 來建立容器，並使 `player.openInventory` 來打開Menu。
    - 但自從 `1.21` 之後，Paper加上了 `MenuType` 及更新了 `InventoryView` 的功能，來更直覺的建立Menu。
    - 而在此得先看看 `Inventory` 跟 `InventoryView` 的差別 : 
        - `Inventory` : 單純裝ItemStack的地方，也就是很單純的容器。
        - `InventoryView` : 當玩家打開Menu時所產生，分為 `TopInventory` 跟 `BottomInventory`，而Top就是menu本人，Bottom則是玩家的背包，兩者都是容器，但都在同一視窗，因此整合稱為View。
    - View除了存取兩個Inventory，還會存取開啟的玩家、視窗標題，並掌控視窗的開啟關閉。
- MenuType建構View ⭐⭐⭐⭐
    - 我們一般會使用MenuType來建構一個InventoryView，比起早期的 `Bukkit.createInventory` 需要自行填入slots，新型的MenuType採用的是Enum形式，規定了slots的格式，而且還可以設置成特殊介面（熔爐、工作台等等）
    - 我就不秀出我怎麼建立的，反正大同小異w。
- 點擊事件與偵測 ⭐⭐⭐⭐⭐⭐
    - 我想要設計一個功能，當玩家開啟menu點擊紅色床後可以回大廳，但這產生出幾個問題
        1. 點擊後要怎麼知道我是點擊「menu內的紅色床」，而不是玩家背包的紅色床？
        2. menu內的紅色床跟其他的紅色床有甚麼差別？
    - 第一個問題 : 可以透過 `inventoryView.getTopInventory() == event.getClickedInventory()` 確認玩家是在menu操作。
    - 第二個問題 : 需要使用物品特殊的PDC（PersistentDataContainer）屬性，它也存在於NBT當中，屬於插件級別的東西，因此不能單純用指令、鐵砧能夠改動，這給我們一個方便之處去賦予紅色床標籤！
- 今天好像寫得有點太多了，明天再繼續！

## Day306
#### 學習重點 : Minecraft Plugin第三課支線 : ItemStack與ItemMeta
- 何謂ItemMeta？
    - 在理解ItemMeta之前，得先看看ItemStack。
    - 何謂ItemStack？ ⭐⭐⭐
        - ItemStack簡單理解就是 : 物品的骨幹，包含「數量、材質、ItemMeta」
        - 可以發現ItemStack似乎把屬性、名字...都包給了ItemMeta，而正是如此！
    - ItemMeta作為一個物品的詳細資訊，卻獨立成了一個介面，為何呢？ ⭐⭐⭐⭐
        - 深入Bukkit邏輯可以發現很多物品本身資訊架構就不一樣，像是Book會存取title、author、content...，而旗幟則有pattern，因此不可能所有物品的資訊都塞進ItemMeta作為成員。
        - 獨立出介面後，ItemMeta本身就只關注所有物品都可以做的「自訂名稱、自訂Lore、附魔...」屬性，而特殊的屬性則由BookMeta、BannerMeta...介面再去繼承，加上函式。
    - 既然所有物品都有「自訂名稱、自訂Lore...」，幹嘛不直接放在ItemStack？ ⭐⭐⭐⭐⭐⭐⭐⭐⭐
        - 首先，Minecraft世界的任何掉落物、箱子內的物品都是ItemStack，**預設** 生成這些東西是 **不需要自訂的屬性**，畢竟量大很耗記憶體，因此才會獨立出來給ItemMeta。
        - 這樣當生成這些物品、或者我建立一個ItemStack，就不會特地去生成ItemMeta，除非等我去設定才會建立。
        - 這邊很有趣，在ItemStack類別是找不到ItemMeta的成員，只能找到底下這行 : 
        ```java=
        public ItemMeta getItemMeta() {
            return this.craftDelegate.getItemMeta(); // Paper - delegate
        }
        ```
        - 其使用了「委託模式+動態工廠轉換」 : 
            - `craftDelegate` 本人是 `ItemStackServer` 介面，在執行期預設實作類別是 `CraftItemStack`，實際去抓取原始的物品資料。
            - 當 `CraftItemStack` 抓到底層的物品meta時，會進到工廠，根據物品回傳相對應的特殊ItemMeta（繼承了 `CraftMetaItem`）。
        - 綜上所述可以發現，「**ItemMeta就是一種Lazy Evaluation**」！
        - 我請AI給我一個流程比較好理解owo : 
        ```
          │ 1. 呼叫 item.getItemMeta()
          ▼
        ItemStack
          │ 委託：this.delegate.getItemMeta()
          ▼
        CraftItemStack (delegate 的具體實作)
          │ 工廠：CraftItemFactory.getItemMeta(...)
          ▼
        CraftMetaItem (動態new出來ItemMeta骨架，實作了ItemMeta)
          │
          │ 2. 拿到後進行修改：meta.displayName("大廳")
          │ 3. 呼叫 item.setItemMeta(meta)
          ▼
        CraftItemStack
          │ 接收 CraftMetaItem，提取內部資料並序列化
          ▼
        net.minecraft.world.item.ItemStack (Mojang 原版底層物品)
        ```
        ```
              ItemMeta (介面)
                   ▲
                   │ implements
              CraftMetaItem (基礎實作類別)
                   ▲
       ┌──────────┴──────────┬─────────────────────┐
       │ extends             │ extends             │ extends
        CraftMetaBook         CraftMetaPotion        CraftMetaSkull ...      
      │ 
      ➤ implements BookMeta   
        ```
- 我發現我這樣寫下去，demo會一直都找不到時間展示ww，明天稍微消停一下好了。

## Day307
#### 學習重點 : Minecraft Plugin第三課 : GUI介面及點擊事件 - 2
- 接續ItemMeta與點擊事件 ⭐
    - 昨天稍微認識了下ItemMeta的特點，今天可以結合昨天所學設計一個特殊的 `RED_BED`，帶有屬性，這樣就可以解決前天的第二個問題 : 「menu內的紅色床跟其他的紅色床有甚麼差別？」。
- ItemMeta的自訂資料屬性PDC ⭐⭐⭐⭐⭐
    - 在ItemMeta中，有規定一種 `PersistentDataContainer（PDC）`，雖然他隸屬於NBT內部，但如它的名字所說，是 **持久的資料容器**，因此不會根據遊戲進行而改變（除非自行去設定）。
    - 且PDC普遍來說是由插件去修改（儘管其隸屬於NBT，但無法輕易透過指令進行修改，除非知道PDC詳細結構）。
- 應用PDC ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - 我們可以透過生成一個ItemStack，材質是RED_BED，接著設定ItemMeta中的PDC，這樣就可以去比對我點這個紅色床是否是正確的紅色床啦～
    - 底下是我的實作code（參考 [PaperMC : PersistentDataContainer](https://docs.papermc.io/paper/dev/pdc/)）
    ```java=
    private void setUpItems(ItemStack item, int pdcValue, int slot){
        item.editPersistentDataContainer(
                pdc -> {
                    pdc.set(
                        this.namespacedKey,
                        PersistentDataType.INTEGER,
                        pdcValue
                    );
                }
        );
        this.inventoryView.getTopInventory().setItem(slot, item);
    }
    ```
    - 這個NamespacedKey的意義是「**設定命名空間**」。因為可能有多個插件對同一物件加PDC屬性，因此在NBT結構中為了分辨，要先設定命名空間，**作為子空間的概念**。
        - NBT結構如下（這邊把namespace跟key分成兩層，但實際是namespace : key） 
        ```
        {
            // 物件原本的原生 NBT (物品的 id, Count 等)
            ... 
            PublicBukkitValues: {

                // 「命名空間 (Namespace)」
                "my_plugin": {

                    // 第二層：設定key-value pairs
                    "my_key": 1b,                         // Byte 
                    "player_score": 1500,                 // TAG_Int
                    "custom_description": "這是一行自訂文字" // TAG_String
                },

                // 另一個插件的命名空間
                "other_plugin": {
                    "cooldown_time": 17182938292l         // TAG_Long
                }
            }
        }
        ```
        - 而宣告一個NamespaedKey會給定命名空間跟第二層Key : `NamespacedKey actionItem = new NamespacedKey(this, "action");` 像這樣。
        - 至於value，則會先給定Type，再來是實際的值。
- GUI View的註冊 ⭐⭐⭐⭐⭐
    - 由於我要確認「玩家是在menu操作，而不是一般容器操作」，儘管我前天的想法是 `inventoryView.getTopInventory() == event.getClickedInventory()`，但「只能確認玩家是在容器操作而不是背包操作」，我似乎誤解了。
    - 因此我先設計了一個　`MenuManager`，當玩家使用「**插件給定**」的紅色床or指令or...的方式開啟View時，先把這個View註冊到Manager當中。
    - 接著玩家點擊事件發生時，我就先去確認該事件的View是否有被註冊，而玩家關閉View時，就自動去呼叫Manager註銷。
    - 實際作法如下 : 
    ![image](https://hackmd.io/_uploads/rJZPHT8pMx.png)
    ![image](https://hackmd.io/_uploads/BJNKH6ITze.png)
    ![image](https://hackmd.io/_uploads/ByNoS6IpMl.png)
    ![image](https://hackmd.io/_uploads/rk32Sa86fg.png)

## Day308
#### 學習重點 : Minecraft Plugin第三課 : GUI介面及點擊事件 - 3
- PDC取得及判別 ⭐⭐⭐⭐
    - 透過昨天的 `item.editPersistenDataContainer` 可以去取得ItemStack的ItemMeta並修改PDC。
    - 而今天則是要將PDC取出來，並判斷物品PDC是否有正確的標籤，才能執行後續程式。
    - 取得PDC : 
    ```java=
    Integer value = event.getCurrentItem().getItemMeta().getPersistentDataContainer().get(
            this.namespacedKey, 
            PersistentDataType.INTEGER
    );
    ```
    - 要注意的是，與一般Container一樣，記得要做null check。
- Menu解耦與Manager註冊Menu介面代替View ⭐⭐⭐⭐⭐⭐
    - 我先抽離出了Menu介面，讓其他Menu（如LobbyMenu）去實作它。
        - Menu介面規範了getView的功能，讓menu與view綁定。
    - 接著將原本MenuManager存取InventoryView的部分改成了存取Menu介面。
        - 再藉由「介面規範的getView」與「sessionCheck的InventoryVeiw參數」做比對！
- addButtons替換setItems，加入Consumer之Callback接收觸發動作 ⭐⭐⭐⭐⭐
    - **原本** setItems單純接收Material、slot、pdcValue去建立一個帶有資訊的ItemStack，但實際動作卻要我再寫一個對應函式，有點麻煩。
    - 因此我改成除了接收上述三者，還會接收 `Consumer<InventoryClickEvent>` ，在同一函式 `addButtons` 完成所有設定。
        - 前三者一樣放進inventoryView去setItem。
        - 而後者則放進我自製的menuMap，以pdcValue對應Consumer，這樣當我取出pdcValue後就可以找到相對應的動作啦~~
    - 不過這邊留個小疑問 : 「我似乎可以直接將slot作為key對上Consumer就好，這樣可以省去PDC的存取問題emmmm」。

## Day309
#### 學習重點 : Minecraft Plugin第四課 : 指令設計
- 比對過往指令系統 ⭐⭐
    - 過往在使用spigot時，是去實作 `CommandExecutor`，同時於onEnable註冊指令，最後還要在 `plugin.yml` 定義指令。
    - 而使用Paper，則有兩種方式。
        - 新版的paper提供了 `Brigadier` 的方式來建立指令，簡單來說就是結合Builder+lambda的方式來快速實作
        - 另外一個是較簡單的、與Bukkit/Spigot類似的方式，但「**省去了plugin.yml定義**的步驟」，其餘幾乎一模一樣。
    - paperAPI說明是這樣的 : 「For very simple commands Paper has a way to declare **Bukkit-style** commands by implementing the BasicCommand interface.」，我想說先從與spigot類似的風格來設計會比較熟悉！
- 指令設計 ⭐⭐⭐⭐
    - 首先要先做的就是實作 `BasicCommand`，基本上只需要覆寫 `execute` 即可，而內容與spigot大同小異，可以直接看我設計的成果！
    ![image](https://hackmd.io/_uploads/HytyYoKTMg.png)
    - 由於我將開啟menu的部分獨立出來，因此可以同時在 `RED_BED` 與 `指令系統` 觸發menu的開啟。
- 抽離MenuManager ⭐⭐⭐⭐
    - 原本MenuManager是在Listener被new出來的，但我的宗旨是「所有人共用同一個Manager」，因此我將其改到啟動類別中實例化，所有事件/menu/指令都用同一物件（**不過這似乎會有資源競爭的問題**...emmm）
    - 透過抽離manager，我就可以在指令類別的建構式傳進manager參數去取得啦~

## Day310
#### 學習重點 : Minecraft Plugin第四課 : 指令樹
- 何謂指令樹？ ⭐⭐⭐⭐
    - 我們知道在Minecraft中指令後面可以帶有參數，且每個參數可以對應到更多的參數，因此一個指令可以分出去多個分支，且每個分支還會有分支，如此以來就形成了指令樹。
    - 在過往的指令設計當中，我們一般會偵測 `args[0].equals("...")`，然後做出相對應的動作，但參數一多，等於是要有很多 `if-else` 做包裝，顯得冗餘且複雜。
    - 因此paper提供了一個輕鬆建立指令樹的方式，且對每個參數做包裝，這樣一來就有 **規範、包裝** 的概念，讓每個參數得到一個家的感覺ww（不然原本放在if-else）很容易就可以被更動，不是那麼嚴謹。
- 指令樹如何建立？ ⭐⭐⭐
    - 參考 [PaperMC - Command trees](https://docs.papermc.io/paper/dev/command-api/basics/command-tree/) 的作法，使用LiteralArgumentBuilder先建立一個指令的根結點，也就是斜線後的指令開頭，接著再接上不同的參數後綴。
    ```java=
    LiteralArgumentBuilder<CommandSourceStack> root = Commands.literal("customplugin");
    root.then(Commands.literal("reload"));
    root.then(Commands.literal("tphere"));
    root.then(Commands.literal("killall"));
    ```
    - 接著在其中就可以使用execute執行lambda，因此實作與參數本體綁在一起，最後在一起build上去，整套流程明顯清晰許多啦～
    - 至於實作，明天再來！最近有點忙.w.

## Day311
#### 學習重點 : Minecraft Plugin第四課 : 何謂CommandSourceStack？
- 前言 ⭐⭐
    - 我覺得在實作指令樹及參數前，可以先來了解何謂CommandSourceStack！
    - 這樣對之後寫參數節點時感覺比較清晰一些！
- 何謂CommandSourceStack ⭐⭐⭐⭐⭐
    - 在過去的spigot設計當中，我們會使用CommandSender來設計指令，但這有些問題，也就是我們只能「**取得發送指令的來源**」，但沒辦法知道，來源是否等於執行指令的實體，有可能是「伺服器以玩家身分執行指令」，此時來源就是伺服器，但執行者是玩家。
    - 因此CommandSourceStack作為CommandSender的擴大版，除了內部定義了getSender（指令的根來源是誰），還定義了getExecutor（實際執行實體），甚至是Location、Rotation等定義。
    - 這樣當伺服器使用 `/execute as xiaoba run ...` 時，sender就是console，而executor就是小八我拉～
    - 可以發現，CommandSourceStack就是圍繞著execute這個指令在轉嘛！
- 實際的意義？ ⭐⭐⭐⭐⭐⭐
    - 既然知道CommandSourceStack會將Executor、Sender、Location全部解耦，表示每次執行指令，這些內容物所代表的涵義都會不同。
    - 我實際寫了個 `/test hi`，觸發時會發送hi給 `Sender`，且在終端機印出位置。
    - 當我以終端機發送 `/execute as ... run test hi` 時，會看到以下訊息 : 
    ![image](https://hackmd.io/_uploads/SkWniYh6Ge.png)
    - 若是玩家發送 `/test hi`，則會變成 : 
    ![image](https://hackmd.io/_uploads/rk4hoKhpGx.png)
    - 因此可以發現Location若沒有指定（`at ...`），那就會是整個Stack當初執行的sender位置。
    - 這邊就可以看到其實 `execute` 的指令後綴每一步都是在「設定」，無論是 `as ...`（設定Executor），`at ...`（設定Location）都是這樣的！

## Day312
#### 學習重點 : Minecraft Plugin第四課 : 指令樹實作
- 要怎麼實作？ ⭐⭐⭐
    - 首先要先分清楚 `LiteralArgumentBuilder` 跟 `LiteralCommandNode` 的協作關係。
        - 前者是建立樹的過程，而後者是樹本人。
    - 因此我們會利用 `LiteralArgumentBuilder` 的鍊式寫法，定義每個指令的 `名稱`、`後綴`、`執行內容`。
    - 接著使用 `.build()` 取得回傳好的樹 `LiteralCommandNode`，並註冊到插件中。
- 實作過程 ⭐⭐⭐⭐⭐
    - 先創建一個指令類別，我以 `/spawn <entity>` 做測試。
    ```java=
    public class SpawnCommand {
        public static LiteralCommandNode<CommandSourceStack> create(){
            return Commands.literal("spawn").then(
                    Commands.literal("creeper").executes(
                            // ...執行內容
                    )
            ).then(
                    Commands.literal("zombie").executes(
                            // ...執行內容
                    )
            ).build();
        }
    }
    ```
    - 接著設計生成生物的函式 : 
    ```java=
    private static int spawn(CommandSourceStack source, EntityType type){
        // 直接以Executor寫，可以避免掉sender是否為實體的問題
        if (!(source.getExecutor() instanceof Player player)) return 0;
        Location loc = player.getLocation(); 
        System.out.println(loc);
        player.getWorld().spawnEntity(loc, type);
        return 1;
    }
    ```
    - 我發現我很不會用Early return的設計模式ww，似乎得習慣一下ww。
    - 最後要到插件啟動點做註冊 : 
    ![image](https://hackmd.io/_uploads/ryK6DZA6fx.png)
    - 最後就可以得到 : 
    ![image](https://hackmd.io/_uploads/S1BkF-0Tfg.png)

## Day313
#### 學習重點 : Minecraft Plugin第四課 : 指令參數
- 關於參數輸入 ⭐⭐⭐
    - 在Commands中有分成 : `literal`、`argument`，而literal就是所謂文字後綴，而argument是可供使用者自由輸入的「值」。
    - 一般來說跟literal的寫法相同，但在存取值的部分則需要加個東西 : 
    ```java=
    Commands.literal("heal")
        .then(Commands.argument("amount", DoubleArgumentType.doubleArg(1.0, 20.0))
              .executes(
                ctx -> healByAmount(ctx.getSource(), DoubleArgumentType.getDouble(ctx, "amount")
                )
        ))
        .build();
    ```
    - 簡單來說就是在當前context設下一個變數來存使用者輸入的值，而這些type是由ArgumentType所規範，當然也可以自己設計，只是這個偏複雜，之後再來研究！
    - 且參數可以設置大小值，這樣在伺服器當中輸入不符合範圍之值會顯示紅字，十分方便。
    - 這個感覺跟PDC存的key-value pair很像！感覺Mojang的設計方式都長得很像JSON格式ww

## Day314
#### 學習重點 : Minecraft Plugin第四課 : 特殊指令參數
- ArgumentTypes的參數 ⭐⭐⭐⭐⭐
    - 在進入客製化參數之前，我們可以先來看看官方提供的特殊Arguments。
    - 常見的像是 : `minecraft:...` 後面接上物品的名稱的ItemStack、`players` 提供目標選擇器（也就是所謂的 `@p、@a...`）。
    - 今天我利用目標選擇器設計了一個可以對特定玩家s發訊息的指令 `/admin send <target> <message>`，剛好結合了特殊argument以及一般String type。
- 實作內容 ⭐⭐⭐⭐
    - 以下是我的CommandNode : 
    ```java=
    public static LiteralCommandNode<CommandSourceStack> create(){
        return Commands.literal("admin")
                .then(Commands.literal("send")
                .then(Commands.argument("target", ArgumentTypes.players())
                        .then(Commands.argument("message", StringArgumentType.greedyString())
                            .executes(
                                ctx -> {
                                    var resolver = ctx.getArgument("target", PlayerSelectorArgumentResolver.class);
                                    var players = resolver.resolve(ctx.getSource());
                                    var msg = StringArgumentType.getString(ctx, "message");
                                    players.forEach(p->p.sendMessage(msg));
                                    return Command.SINGLE_SUCCESS;
                                })
                        )
                ))
                .build();
    }
    ```
    - 我在實作的時候確實有體會到context的概念，他就像是一個節點儲存庫，我可以針對當前節點存值取值，但僅限於當前分支，下文可以使用上文提供的arguments！
- 最近剛好在考試，所以沒什麼時間寫其他東西，等考完再報復性學一波ww。

## Day315
#### 學習重點 : Minecraft Plugin第四課 : 指令權限設計
- 關於指令權限 ⭐⭐⭐⭐
    - 在插件當中，我們通常會在指令設計中加入權限驗證，而好處在於只要沒有權限，甚至連指令都 **無法找到**（而不是找到指令送出是紅字）
    - 而在原本實作BasicCommand的設計中，我們會需要實作 `permission` method並回傳這指令類別的權限要求。
        - 但這就沒有辦法做細分，像是主指令可以，但後綴限制等等...。
    - 而在新版的鍊式寫法，可以在每個Commands後加上 `.requires`，並且提供Predicate，通常是以 `hasPermission` 的內建寫法去尋找sender有沒有該權限。
    - 接上昨天的寫法，就會長這樣 : 
    ```java=
    public static LiteralCommandNode<CommandSourceStack> create(){
        return Commands.literal("admin")
                .requires(commandSourceStack -> commandSourceStack.getSender().hasPermission("commandPerm.send"))
                .then(Commands.literal("send").then( // ...
    ```
- 給予權限 ⭐⭐⭐
    - 而一般會在 `plugin.yml` 設計權限對應的角色（是否op、全面開啟...）
    - 應該會長這樣 : 
    ```yaml=    
    permissions:
      commandPerm.send:
        description: send command only for operator to use
        default: op
    ```

## Day316
#### 學習重點 : Minecraft Plugin第五課 : TextComponent.1
- 關於TextCompenent的設計 - 偷懶部分
    - 今天沒什麼時間，先簡單帶一個Component的設計
    - 我們知道在Minecraft中，有三種顯示字的形式 : `chat、actionbar、title`
    - 而字體本身也可以觸發clickEvent，因此這次主軸應該會著重於這些Component的鍊式寫法。
    - 話說有一個網站似乎可以直接提供模板生成程式！[Component Studio](https://component-studio-six.vercel.app/)
    ![image](https://hackmd.io/_uploads/rJyM-x7Czx.png)
    - 基本上就是給一個ComponentFactory，只需要取得回傳值即可。

## Day317
#### 學習重點 : Minecraft Plugin第五課 : TextComponent.2
- 關於Audience ⭐⭐⭐
    - 在sender的介面中，可以發現其繼承了Audience的介面，而Audience就用來統一所有訊息的事件，包括chat、actionbar、title等等，再藉由不同實體去實作Audience（Sender就是其中一個。
    - 基本上只要跟「通訊」相關的實體，都會實作Audience，因此我們才可以使用sendMessage...。
- 關於actionbar、title的設計 ⭐⭐⭐
    - 而如同Audience所設計的，有包括actionbar跟title的傳送，且title可以加上Duration這種漸入漸出的字幕設計。
    - 以下是我的設計 : 
    ![image](https://hackmd.io/_uploads/BJXmpo4Rfg.png)

## Day318
#### 學習重點 : Minecraft Plugin第六課 : Configuration
- 關於Configuration ⭐⭐⭐
    - 我們知道在插件有個 `config.yml` 可以被設計後讀取，使插件使用者可以於後台藉由該檔案來設定數值。
    - 像是最常見的Essential就提供了像是更改暱稱前輟、home點數量、權限設計等configuration。
    - 然而在Minecraft究竟要如何讀取與設計呢？
- 設計config.yml ⭐⭐⭐⭐
    - 首先要先在 `resources/` 下建立 `config.yml`，而yml架構就不說了，應該已經很了解了w。
    - 我們即可在其中寫下要提供給使用者的配置變數。
    - 而在啟動函式中，需寫下 `saveDefaultConfig` 來將程式設計的config儲存到輸出資料夾中（注意！若目標資料夾已有config，則不會覆蓋）
- 讀取config.yml ⭐⭐⭐
    - 假設我要在原本announceCommand被呼叫時，讀取 `config.yml` 的變數路徑，可以這樣寫 : 
    ```java=
    //為避免該路徑意外不存在，可以加入預設值
    plugin.getConfig().getInt("testing", 10) 
    ```
    - plugin由啟動函式create該指令時傳入，接著就可以取值拉～

## Day319
#### 學習重點 : Minecraft Plugin第六課 : 客製化Configuration與讀取
- 關於YamlConfiguration讀取這回事 ⭐⭐⭐⭐
    - 首先要先釐清兩件事 : 
        - `.jar` 內部通常會在 `resources/..` 放預設配置檔，無論是官方提供的config，抑或者是自己的檔案。
        - 執行插件後，`resources/..` 的配置檔會輸出到 `plugins/<插件名稱>/..` 之中，也就是所謂的硬碟存取區。
        - 接著我先透過讀取配置檔時，會先將其讀到RAM中，直到save被呼叫才會更新到硬碟中，因此未save前只要伺服器關閉，配置檔也不會更新。
- 該如何客製化檔案 ⭐⭐⭐⭐⭐
    - 簡單來說，需要幾行程式
    ```java=    
    File itemYml = new File(getDataFolder(), "item.yml");
    if (!itemYml.exists()) saveResource("item.yml", false);
    YamlConfiguration config = YamlConfiguration.loadConfiguration(itemYml);
    ```
    - 當啟動 `.jar` 時，會先確認item.yml是否存於硬碟中，不存在才會做新增，存在的話也不會做覆蓋（因為設為false）。
    - 接著我們就可以透過 `loadConfiguration` 將檔案讀到RAM中，進行後續getString、getInt等動作。
- 關於讀寫占用執行緒問題 ⭐⭐⭐⭐⭐
    - 一般來說，我們可以先設計POJO並在啟動時反序列化yml檔，將其映射到POJO上，這樣當要讀取配置時，直接使用物件即可。
    - 但若是遇到需要時常更新硬碟配置的檔案時，可能就得使用非同步寫法來優化效能。

 ## Day320
#### 學習重點 : Minecraft Plugin第六課 : 客製化Configuration實測
- 客製讀取YamlConfiguration ⭐⭐⭐
    - 透過昨天的測試，我們可以客製化自己的yml檔，並且透過 `YamlConfiguration` 來做讀取，而今天我將其獨立了出來，並宣告一個客製化config物件，供其他系統使用。
    ![image](https://hackmd.io/_uploads/BJFtQI_AMe.png)
    - 透過載入、getter，即可在enable時，將資料載入進RAM中等待使用。
    - 不過要注意的是，若更動了announce.yml的檔案，只能重啟server以載入最新的yml配置。 
- 實際測試 ⭐⭐⭐
    - 我透過 `/announce`，讀取 `announce.yml` 的messages，並藉由配置length去跑迴圈，最後sendMessage！
    ![image](https://hackmd.io/_uploads/ryoWXUuRGx.png)
    ![image](https://hackmd.io/_uploads/H10bm8_Czl.png)

## Day321
#### 學習重點 : Minecraft Plugin第六課 : MiniMessage結合Configuration
- MiniMessage ⭐⭐⭐
    - 原本設定TextComponent需要使用 `.color`、`.decorate` 把一段文字做包裝，我原本還很好奇不是可以使　`&a` 之類的方式嗎？
    - 但現在主流似乎都使用 `<green>` 這種方式來設計，一方面是支援性高，且還支援點擊事件、懸停文字等。
    - 而且ChatColor現在也被改為 `Depreciated` 了QAQ。
    - 現在支援 `<>` 寫法的，會使用MiniMessage來操作 : 
        - 一樣先在config設置message，但其中加上 `<bold>hi</bold>` 類似html的形式。
        - 接著透過config取值出來後，以MiniMessage的 `MiniMessage.miniMessage().deserialize(...)` 做解析，接著就可以取得一串Component後就可以輸出拉～
- 實際測試 ⭐⭐
    - 我設定當我使用 `/announce` 時，可以輸入訊息並搭配自訂義顏色 : 
    ![image](https://hackmd.io/_uploads/SyBnbg5Cfg.png)

## Day322
#### 學習重點 : Minecraft Plugin第七課 : Vector、Direction、Location
- 關於Location、Direction、Vector ⭐⭐⭐⭐
    - 首先要釐清這三者的關係 : 
        - Location : 表示Entity位置，x、y、z軸、pitch(抬頭低頭)、yaw(左右擺頭)等等
        - Vector : 一組向量，表示x、y、z的量
        - Direction : 本身就是Vector，建立在實體的視角之中，且是一個長度為1的向量（單位化）
    - 解析完三者後，可以來看Location與Direction被Entity取出來後的使用方式 
    - 要先釐清的是，`getLocation`與`getDirection` 都是複製物件。
    - 因此當我們要設定時，需要再使用 `.set` 來設定。
- 實際測試 : 踩壓力板實現突進 ⭐⭐⭐
    - 我利用大型伺服器常見的踩壓力板可以往前噴的功能來測試Location、Direction、Vector的概念！
    ```java=
    // 設置仰角
    Location location = player.getLocation();
    location.setPitch(0);
    
    // 設置向量
    var dir = location.getDirection();
    dir.multiply(1.6);
    dir.setY(1);
    
    // 設置速度
    player.setVelocity(dir);
    ```
    - 我還想要搭配自訂義config，這樣可以讓使用者自行觸發條件，因此上述僅把物理方面寫好，明天繼續！

## Day323
#### 學習重點 : Minecraft Plugin第七課 : 搭配Config實作LaunchPad
- config自定義讀取 搭配 Launch-pad ⭐⭐⭐⭐⭐⭐
    - 昨天我設定好了噴射台的物理部分，今天我接上了config的配置檔設定，自訂義踩到壓力版配上指定方塊時，會觸發噴射buff。
    - 我先在config定義了以下結構 : 
    ```yaml=
    events:
      launch-pad:
        enabled: true
        block: DIAMOND_BLOCK
    ```
    - 接著利用getConfig讀取檔案，在藉由Material提供的String to Material比對，取得Material。
    - 以下是完整程式 : 
    ![image](https://hackmd.io/_uploads/H1jmQz3RGl.png)
    - 步驟如右 : `確認是physical > 確認互動方塊是壓力板 > 確認launch-pad啟動 > 確認下方方塊是launch-pad方塊 > 確認玩家狀態 > 噴射`
    - 影片展示 : 
    <video src="https://r2.uploads.tw/2026/11/ywa7BCBrs4.mp4" style="width: 100%; max-width: 640px;" controls playsinline></video>

## Day324
#### 學習重點 : Minecraft Plugin第七課 : Configuration的reload
- 關於指令的reload config ⭐⭐⭐
    - 由於每次在plugin當中修改配置檔後，都需要重新啟動才會生效（重新loadConfiguration）
    - 那我就想說，為何不能設計一個指令去讀取所有配置檔作為suggestion，且具有權限的人可以呼叫reload去重新讀取該配置檔呢？
- reload指令步驟 ⭐⭐⭐
    - 首先是先在啟動時，讀取所有配置檔，並存進 `File[]`，作為成員。
    - 接著在reloadCommand設計一個argument，利用suggestion讀取剛剛的 `File[]` 成員，作為suggestionBuilder回傳。
    - 最後選取reload目標後，執行loadConfiguration的函式！
- 實際結果 : ⭐
    ![image](https://hackmd.io/_uploads/rJljF1ARMe.png)
    ![image](https://hackmd.io/_uploads/HyUsYkCAzx.png)

## Day325
#### 學習重點 : Minecraft Plugin第八課 : Dialog.1
- 何謂Dialog ⭐⭐⭐⭐
    - Dialog是Minecraft在1.21之後出的原生對話框，這邊其實我就十分陌生了，因為以前沒玩過w
    - 簡單來說，一個對話框會有title、body、input...，這些在Dialog都屬於 `base`; 而對話框的類型需要藉由 `type` 來做設定，根據我base是設計成甚麼形式以及導向來決定type！
    - 舉個例子 : 假設base問「是否前往大廳？」，那type就會配 `confirmation`，因此底下會出現 `yes/no` 的按鈕。
- 基本架構 : ⭐⭐
    - 參考PaperMC的範例 : 
    ```java=
    Dialog dialog = Dialog.create(builder -> builder.empty()
        .base(DialogBase.builder(text("Title")).build())
        .type(DialogType.notice())
    );
    player.showDialog(dialog);
    ```
    - 此時notic作為type，底下就會出現一個 `確認` 按鈕。
    ![image](https://hackmd.io/_uploads/ryBjsEkJml.png)
    - 但我目前還尚未研究透徹，明天再繼續！

## Day326
#### 學習重點 : Minecraft Plugin第八課 : Dialog.2
- 深入研究 Dialog 的輸入表單（DialogInput）⭐⭐⭐⭐
    - 昨天只有看基本的Dalog架構，今天直接來做一個小功能：「公告發布器」！
    - 以前在箱子 GUI 裡面，如果想要讓玩家「輸入文字」是非常痛苦的事（可能要開假鐵砧之類的）；但原生 Dialog 直接在 base 裡面內建了 inputs()！
    - 這次主要用到兩個元件，每個都要設定一個 key，之後取值全靠它：
        - `DialogInput.text("message", ...)` : 原生文字輸入框，拿來打公告內容。
        - `DialogInput.bool("show_title", ...)` : 決定「要不要同時在全服螢幕中央顯示 Title 大標題」。
    - 而最後把這些元件放入DialogBase中即可！
- 實作內容 ⭐⭐⭐
    - 順便練習使用Actionbutton的使用方式！
    ![image](https://hackmd.io/_uploads/BJ1QaYekml.png)

## Day327
#### 學習重點 : Minecraft Plugin第八課 : Dialog.3
- 拆解一顆按鈕背後的邏輯 ⭐⭐⭐⭐⭐
    - 我們在設計Dialog按鈕時，會利用ActionButton來設計，並以鍊式寫法設計按鈕內容
    - 設計完Button後，再放進Type指定的button placeholder，因此Button可以算是大組件中的一個小組件。
    - 而Button會以底下幾個部分為主軸 : 
        - `tootltip` : 簡單來說就是hover在按鈕上方時出現的Component
        - `width` : 按鈕的寬度
        - `action` : 這個最重要，去設定觸發的程式
- Action如何設計？ ⭐⭐⭐⭐⭐
    - 其實DialogAction提供了三種設計方式 : `customClick`、`commandTemplate`、`staticAction`，後兩者蠻無聊的我就不研究了ww。
    - 而customClick主要提供兩個參數 : 
        - `(response, audience)` : 透過整個DialogView取得其中填寫的inputText，跟argument類似，最後將response處理後配合自己設計的邏輯對audeince執行動作。
        - `ClickCallBack` : 簡單來說是用於設定該Button的生命週期、能夠被點多少次...。
    - 結合昨天的設計，可以以下方程式碼總結 : 
    ![image](https://hackmd.io/_uploads/Skd0oaZJQg.png)
    ![image](https://hackmd.io/_uploads/ry_TjTWJml.png)

## Day328
#### 學習重點 : Minecraft Plugin第九課 : 排程
- 關於ScheduledTask ⭐⭐⭐
    - 在Minecraft中野可以使用ScheduledTask來做事情。
    - 有接觸過原生Java Schedule後其實對於這個感覺還好，所以直接來實作看看吧！
    - 首先是架構 : 
    ```java=
    plugin.getServer().getScheduler().runTaskLater(
            plugin,
            () -> ctx.getSource().getSender().sendMessage(Component.text("HI")),
            delayTicks
    );
    ```
    - 外者我包的是command.argument，因此可以使用argument存取使用者輸入的delaySeconds，再轉換成ticks，接上實作Runnable！
- 實際成果 ⭐⭐
    - 等待3秒後輸出
    <video src="https://r2.uploads.tw/2026/11/YdTjbBX9vg.mp4" style="width: 100%; max-width: 640px;" controls playsinline></video>

## Day329
#### 學習重點 : Minecraft Plugin第九課 : 排程實作清道夫功能
- 清道夫實作 ⭐⭐⭐⭐⭐
    - 記得以前玩伺服器有用過清道夫插件（雖然聽說會耗效能w）但總感覺很適合排程實作。
    - 之前可以在config中設定 `時間週期、定期、清除之物品、清除訊息` 等等，我想說藉由還原這個插件順便練習排程好了！
    - 今天先把基本的 `/clear <countdown> <period>` 寫好，簡單來說就是發出指令後，過幾秒就清掃第一次，接著按照period週期性清理！
- 成果 : ⭐⭐⭐
    - 程式碼在這
        - 思路很簡單，擷取ctx後，取得World的 `Collection<Item>`，然後直接remove，暫時不做filter
        - 接著利用 `runTaskTimer` 擷取ctx的argument，並實作Runnable的清掃動作 : `item.remove`。
    ![image](https://hackmd.io/_uploads/rkmn6Q4y7g.png)
    - 清除部分等之後寫完再展示好了（絕對不是懶得錄影ww

## Day330
#### 學習重點 : Minecraft Plugin第九課 : 清道夫功能完善Part1
- 世界選擇 ⭐⭐⭐
    - 在進入config設計之前，我先完善清掃功能的指令部分！
    - 首先是關於世界選擇的部分，玩家可以指定清掃世界。
    - 這邊就會用到 `ArgumentTypes` 中的World！選擇，超級方便ww。
- 倒數計時 ⭐⭐⭐
    - 昨天我設定的只是單純的delay跟period，但我其實想要做的是「每次period的後n秒可以倒數計時並顯示」。
    - 因此我將countdown改為每次period要開始顯示倒數清掃的變數。
    - 而倒計時我採用AtomicInteger，主要是避免lambd的effectively final問題，畢竟lambda是一個scope，採用物件timer才不會像primitive那樣報錯！
- 實際程式 : ⭐⭐⭐
    - 以下是半成品w
    ![image](https://hackmd.io/_uploads/ryL8-mrkQl.png)
    ![image](https://hackmd.io/_uploads/r1luiGXByme.png)

## Day331
#### 學習重點 : Minecraft Plugin第九課 : 清道夫功能完善Part2
- 關於config設計 ⭐⭐⭐
    - 首先是world的選擇，之前是設計在指令當中利用 `argumentType.world()` 來選擇，而今天新增了一個可以在config的 `worlds:` 當中去配置我要清除的世界。
    - 而 `getSever.getWorld()` 其中可以放置world name去嘗試取得相對應的Workd物件，藉此由原本yml設定的name轉為World物件。
- clear method抽離 ⭐⭐⭐⭐⭐
    - 由於我分為 `從指令當中提取世界`、`從config讀取世界`，兩者的後面邏輯一樣，只是前面讀取途徑不同，因此我把後面邏輯獨立出來，根據 `List<World>` 去設定。
- 半成品程式 : ⭐⭐⭐
    - 底下就是將兩者程式邏輯相同處抽離。
    - 而從yml讀取的list可以直接無痛轉成 `List<String>`，超級方便ww，接著利用Sream方式操作轉成World即可！
    ![image](https://hackmd.io/_uploads/rJr-IXDkXx.png)
     - 預計明天把cron加進去就大功告成啦！

## Day332
#### 學習重點 : Minecraft Plugin第九課 : 清道夫功能完善Part3
- cron設計 ⭐⭐⭐⭐⭐
    - 其實這部分比我想像中的複雜ww，首先是要設定cron的parser，因為paper本身並不支援cron因此我必須先藉由外部 `cronutils`，將String cron轉成Cron物件。
    - 接著透過 `ExecutionTime.forCron`，去決定Time的推算規則。
    - 再來利用 `ExecutionTime.timeToNextExecution()` 放入當前時間去推算距離下次Execute的Duration為何。
    - 透過上述可以寫下這四行 : 
    ```java=
    // 取得cron expression
    String cronExpr = plugin.getConfig().getString("schedule.clearTask.cron", "*/10 * * * *");
    // 依賴utils parsing成Cron物件
    Cron cron = parser.parse(cronExpr);
    // 藉由cron取得執行時間的推算物件
    ExecutionTime executionTime = ExecutionTime.forCron(cron);
    // 取得當前與下一次Execute間隔
    Duration timeToNext = executionTime.timeToNextExecution(ZonedDateTime.now()).orElse(null);
    ```
- 實際成果 ⭐⭐⭐
    - 現在變成是可以透過讀取config的worlds，並根據cron去決定執行間隔。
    ![image](https://hackmd.io/_uploads/BkGCCvd17x.png)
    ![image](https://hackmd.io/_uploads/rJE0ADOJml.png)
- 預計完成 ⭐⭐
    - 明天應該就可以把clearLag的模擬版做好ㄌ，只差設定MiniMessage！

## Day333
#### 學習重點 : Minecraft Plugin第九課 : 清道夫功能完善.final
- config最終配置 ⭐⭐⭐
    - 我最後將config訂為以下樣式 : 
    ![image](https://hackmd.io/_uploads/SyVHehKyXg.png)
    - 加上announcement的讀取就大功告成啦~
    - 喔我順便把音效也加了進來，所以目前倒數 & 清除都有音效ㄌ
- 倒數功能 ⭐⭐⭐⭐
    - 目前就是透過countdown去設定何時開始顯示「清除倒數」，因此必須加上一個schedule（這邊都用sync），因此原executionScheudule改成 `Duration-countdown` 的方式，將後續清除作業交給 `倒數schedule`。
    - 接著就跟指令模式一樣，藉由AtomicInteger去設定倒數timer，然後每20ticks喚醒一次。
    - 最後根據worlds去對每個worlds的players發送一次Sound！
- 指令部分拔除 ⭐⭐
    - 由於有config配置ㄌ，因此指令可以先丟掉啦~ 只留下 `/clear reload` 去重新確定config的更動。
- 實際成果 ⭐⭐
    - 以下是展示影片 : 
    <video src="https://r2.uploads.tw/2026/11/d5mQEqJfXg.mp4" style="width: 100%; max-width: 640px;" controls playsinline></video>

## Day334
#### 學習重點 : Spring 電商專案Part-4 aka 最後收尾 aka 最後一個月了w
- 想法 ⭐⭐
    - 稍微看了一下自己這近一年的努力，其實也收穫了不少東西w。
    - 這次收尾我會著重在 `Docker` 跟 `Redis` 上，這算是一種延伸吧owo，畢竟系統大致上完善即可，可以朝著效能、部屬來走ㄌ！
    - 因此這次我打算跟Part-3一樣，分成前後兩個領域學習，最後再把專案做整合！
    - TODO list : 
        - Redis的整合與設計
        - Docker部屬
- Redis想法 ⭐
    - 由於目前專案上的Category有個樹狀讀取，基本上都是讀取，因此我想說可以藉由Redis存快取，減少打DB的次數！
    - 還有像是Rate Limit、token refresh等都是我想透過Redis完成的！
- Docker想法 ⭐
    - 由於我對Docker算很陌生，只知道他可以部屬專案，然後是隔離環境就這樣w，但我想要玩玩看owo。

## Day335
#### 學習重點 : Docker初見！
- 何謂Docker？ ⭐⭐⭐⭐⭐
    - 在理解Docker之前，先來看看何謂Container！
    - Container 
        - Container是一個獨立且隔離的執行程式，像是我的專案、資料庫...，由專案or服務被打包成 `Image`(映像檔) 所建立出來的，因此Container就像是object，Image就是Class。
        - 每個Container都有自己的IP、Port、主機名...，簡單來說就是一個小型的主機，但少了獨立系統！
    - 而Docker就是聚集了一堆Container，並具備輕量化的Linux核心（WSL2），所有Container共用一個OS Kernel，並由Docker去做配置以及協調。
    - 而配置的工作就會在 `docker-compose.yml`，去做設定
    - 由於常見的MySQL、Redis等本來就有打包好的Image，因此不需要再自行打包，但自己本身的專案就需要藉由 `Dockerfile` 配置打包流程！

## Day336
#### 學習重點 : Docker基本指令與Desktop建置
- docker基本指令 ⭐⭐⭐
    - 藉由昨天的理解，可以知道Docker管理許多Image，而Image可以被建置變成Container，最後啟動Container就大功告成！
    - 因此今天就來學學docker的基本指令！
- 指令 ⭐⭐⭐
    - 拉取image : 如果要下載Image，就需要使用pull將指定Image拉取下來！
    ```=
    docker image pull <TARGET>
    ```
    - 列出image : 而拉取下來後，可以檢查Docker上存在的映像檔
    ```=
    docker image ls
    ```
    - 建置成容器 : 將image列出後，可以找到image的ID，接著需要藉由這個ID來create成Container
    ```=
    docker container create --name <命名容器名稱> -p <本機的Port>:<容器的Port> <ImageID>
    ```
    - 這邊輸入本機port、容器port是為了要轉發自主機上發送的請求給容器
    - 列出容器 : 接著就可以用下方的指令來查看Docker上的容器！而同樣地，容器也會有ID，等等藉由ContainerID來啟動它！
    ```=
    docker container ls -a
    ```
    - 啟動容器 : 再來就是將容器給啟動！
    ```=
    docker container start <容器ID/容器名稱>
    ```
    - 而我們也可以進入容器的shell去使用 `ls`、`cd` 等指令
    ```=
    docker container exec -it <容器ID/容器名稱> sh
    ```
- Docker desktop建置 ⭐⭐⭐
    - 首先是去Docker下載桌面版，並安裝WSL配置輕量化的Linux核心，作為Docker的OS Kernel
    - 接著就可以用圖形介面來執行剛剛的指令啦w，甚至可以在裡面找不同公司支援的Image檔！
- Docker vs. VM ⭐⭐⭐
    - 我覺得這張圖畫得不錯 - [The Good and the Bad of Docker Containers by AltexSoft](https://www.altexsoft.com/blog/docker-pros-and-cons/) : 
    ![image](https://hackmd.io/_uploads/H17sHsTkXg.png)
    - 其實分別很簡單，就差在一個執行環境是否有獨立的核心以及硬體而已！

## Day337
#### 學習重點 : Dockerfile與docker-compose
- 兩者分別為何？ ⭐⭐⭐
    - 簡單來說，Dockerfile用於「將一個專案、程式打包成Image檔」，而docker-compose用於串聯每個Container，包含連線、以及啟動參數。
- Dockerfile ⭐⭐⭐⭐⭐
    - 簡單理解Dockerfile就是以「疊層」的方式來看，比如我建置我的Spring專案 : 
        - 先去裝 `maven、JDK`
        - 接著再去 `pom.xml` 找到所有依賴套件並下載
        - 打包成 `.jar`
        - 進到第二階段 : 捨棄原本的maven，只留下JRE跟jar檔
        - 最終形成Image！
    - 因此Dockerfile就是將原本笨重的專案變成輕量化的Image！
- docker-compose.暫留明天寫 ⭐
    - 這邊有點複雜，我明天再繼續寫w，今天有點小忙

## Day338
#### 學習重點 : docker-compose的架構
- 基本架構 ⭐⭐⭐⭐
    - 我們已經知道docker-compose是在串聯Containers，因此在該檔案中，會分成三部分 : 
        - services : 要啟動的容器服務(一般配置Image)
        - volumes : 宣告持久化資料空間
        - networks : 建立虛擬網路，一般傾向docker內部共用預設網路
- services ⭐⭐⭐⭐⭐
    - 這也是最重要的部分，要去設定每個服務的
        - 容器來源(Image)
        - 連線ports
        - 環境變數
        - 資料掛載區(volumes)
        - healthcheck(容器上線後執行的指令確認服務正常)
        - depends_on(此容器上線前應該先等哪些容器上線)
- volumes ⭐⭐⭐⭐⭐
    - 由於容器是可以被刪除的，因此針對容器掛載的資料，需要有個區塊永久化儲存，否則就會跟著容器一起消失！
    - 一般來說volumes的掛載會跟database container相關，所以在services的db服務中一定會有volumes的路徑設定（`外部端口 : db內部路徑`）
    - 因此在volumes這塊只需要指定路徑外部端口即可存取db
- 架構呈現
    ```yml=
    services:
      mysql:
        image: mysql:8.0
        environment:                  
          MYSQL_ROOT_PASSWORD: # ... 
          MYSQL_DATABASE: # ...
        ports:                         
          - "3307:3306"
        volumes:                      
          - mysql_data:/var/lib/mysql
        healthcheck:                   
          test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
          interval: 5s
          timeout: 5s
          retries: 10

      app:
        build: .                      
        ports:
          - "8080:8080"
        environment:
          SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/mall?useSSL=false&serverTimezone=Asia/Taipei&allowPublicKeyRetrieval=true
          SPRING_DATASOURCE_USERNAME: # ...
          SPRING_DATASOURCE_PASSWORD: # ...
        depends_on:
          mysql:
            condition: service_healthy 

    volumes:
      mysql_data:
    ```
- 指令打包 ⭐⭐⭐
    - 啟動指令只需要呼叫該compose即可
    ```=
    docker compose up -d
    ```
    - 加 `-d` 可以讓compose過程在背景執行，後面也可以加上 `--build`，這樣可以重新打包改動過的程式、Dockerfile！

## Day339
#### 學習重點 : schema.sql與data.sql初始化配置
- 資料庫的初始化配置 ⭐⭐⭐⭐⭐
    - 今天先跳脫docker，來看看Spring Boot是如何配置資料庫的！
    - 學Spring這麼多天了，其中的精隨就是「約定大於配置」，因此儘管說要配置資料庫，不如說是把資料庫語法放到某個資料夾即完成配置！
    - 因為Spring在預設情況下，會去 `src/main/resources/` 掃描相關配置檔，包括 `schema.sql`、`data.sql`，前者用於建表，後者用於塞入預設資料。
- Spring預設的classpath ⭐⭐⭐⭐⭐
    - Spring預設的classpath在編譯時期會將 `src/main` 中的 `java/`、`resources/` 檔案放到同一資料夾中。
    - 因此當我說「Spring的classpath」時，我的 `org/` 會跟 `application.properties`、`data.sql` 等同一階層。 
- Spring掃描資料庫配置 ⭐⭐⭐⭐
    - Spring預設掃描資料庫的設定是 : 
    ```=
    spring.sql.init.schema-locations = classpath*:schema.sql
    spring.sql.init.data-locations = classpath*:data.sql
    ```
    - 由於專案大多會依賴其他套件，若其他套件也有設定schema、data，則也必須在啟動時掃描到，因此預設的classpath會加上 `*`，表示所有classpath（每個專案的最上層），都去掃描其中的 `...`。
- 關於 `schema.sql` 與 `data.sql` ⭐⭐⭐⭐⭐⭐
    - 其實內部邏輯很簡單，就是執行建表，跟塞資料。
    - 不過我們知道 JPA實體在Hibernate執行時，就會根據成員建表了，所以我在建表時，只需要針對「不是JPA實體的資料」即可。
    - 好比如說我的shedlock是用於執行緒上，因此不是實體，此時就需在schema上加入建表指令。
    - 而 `data.sql` 則是塞入預設資料，像是我的Role本身與Permission有映射關係，所以在role、role_permission上都需要預設角色跟其關聯之權限，此時就會在data寫入相關指令。

## Day340
#### 學習重點 : docker的environment設定、redis部屬
- docker-compose中的Environment setting ⭐⭐⭐⭐⭐⭐
    - 透過昨天的架構認識，我們知道在設定service時，有個叫做environment的東西。
    - 它的原理很簡單，內部設定環境變數，再由Container去做讀取。
        - 這邊要注意，儘管Containers共享OS Kernel，但Container設定的環境變數屬於其process（私人記憶體），因此容器們是無法讀取對方設定的環境變數！
    - 像是我的Mall專案，由於SQL在不同環境需要有不同設定方式（本地端用localhost:3306，docker用mysql:3306、AWS用...），因此十分適合使用環境變數，再由mall專案的application去找到環境變數做賦值。
    - 還有個好處是，未來我要把專案開源給其他人使用時，對方可以填寫環境變數接到自己的SQL。若我Hard code在專案封包中，這樣會造成資安疑慮且不解耦。
- redis的設定 ⭐⭐⭐
    - 要設定redis並連結上Spring Boot專案，要做兩步 : 
        - 設定service
        - 放到環境變數供 `application.properties` 讀取。
    - service的設定與mysql大同小異 : 
        ```=
      redis:
          image: redis:7-alpine
          ports:
            - "6379:6379"
          healthcheck:
          test: [ "CMD", "redis-cli", "ping" ]
          interval: 5s
          timeout: 3s
          retries: 5
        ```
    - 而環境變數則是放到mall的service中 : 
        ```=   
        environment:
          # ...
          SPRING_DATA_REDIS_HOST: redis
          SPRING_DATA_REDIS_PORT: 6379
        ```
        - 這邊不需要在application寫任何東西，因為Spring官方就有「預設」redis的環境變數讀取，因此只要environment設定的變數名稱一樣即可被mall專案連上。
        - 不過還是要先去 `pom.xml` 引入 `spring-boot-starter-data-redis`！

## Day341
#### 學習重點 : redis串接 - Spring RedisConfiguration
- 串接的第一步 : 啟用Redis與快取 ⭐⭐⭐⭐⭐⭐
    - 由於 `pom.xml` 這部分就只是單純引入redis跟快取，就不多寫了owo
    - 先來看看Spring是如何序列化的 : 
        - Spring會將DTO序列化成byte[]，因此DTO通常需要實作Serializable（平常回傳給前端，走的是 `@RestController`，有配備Jackson，因此不會走序列化這條路）
        - 因此存進Redis時，是一串byte，十分難懂。
    - Spring設計 `GenericJackson2JsonRedisSerializer` :
        - 因此當我們要實現快取，通常會先以Spring提供的這個類別「將物件轉成JSON字串，再送進redis的Map」。
    - 了解完流程後，接著就可以在 `config/` 下加入Redis的Config，且在其中以兩層架構來設計快取 : 
        - `jsonSerializer` : 將物件序列化成JSON字串。
        - `cacheConfiguration` : 設計cache的TTL、鍵值對

## Day342
#### 學習重點 : redis串接 - 細看RedisConfiguration
- 何謂ObjectMapper？ ⭐⭐⭐⭐
    - 我們知道在 `@RestController` 的設計當中，回傳一個Object給前端，會在中間被Jackson轉成JSON後才呈現。
    - 而Jackson轉換的核心邏輯就是使用ObjectMapper在做事！
        - Spring有註冊一個預設的ObjectMapper Bean，幫你設定好所有轉換流程，通常不太需要動到，要用也可以直接注入。
    - 因此可以說，ObjectMapper就是「JSON跟Java Object之間正反序列化的轉換器」。
- 如何自行配置一個ObjectMapper？ ⭐⭐⭐⭐⭐⭐⭐
    - 先說說為何要自己配置 : 
        - Spring預設轉換成JSON的mapper當中並不會記錄該Object的型別，因此不具備被轉換回來的設定。
        - 而我們在Request要求使用者傳入JSON時，都會先給定傳入的目標DTO類別，因此傳入時有類別依據。
        - 所以綜上所述，Spring預設的mapper沒有理由要特別紀錄object型別。
        - 當我們要存進redis時，就是等哪天要取出來嘛，所以這時候就必須確保存進去的JSON格式要記錄class，才能在轉回時有類別依據！
    - 因此我們會在ObjectMapper的設計當中加入這個 : 
    ```java=
    objectMapper.activateDefaultTyping(
                LaissezFaireSubTypeValidator.instance,
                ObjectMapper.DefaultTyping.NON_FINAL,
                JsonTypeInfo.As.PROPERTY
    );
    ```
    - 告訴自定義ObjectMapper在轉換時，必須存入 `"@class" : ..."`。
    - 接著再把ObjectMapper塞進 `GenericJackson2JsonRedisSerializer`。
- Redis快取設定 ⭐⭐⭐⭐
    - 在快取配置當中，需要給定快取的時效性與鍵值對存取的方式。
    - 關於鍵值對 : 
        - 我們知道值就是JSON字串，那麼鍵呢？
        - 鍵其實就是針對要快取的method做annotation時，去命名的。
        - 如以下範例 : 
        ```java=
        @Cacheable(value = "categoryTree", key = "'all'")
        public Response<List<CategoryResponse>> getTree(){//...}
        ```
        - 最後會被組成一個key叫做 : `categoryTree::all`，對上JSON字串作為value。
    - 以上所述，可以配置以下流程 : 
    ```java=
    @Bean
    public RedisCacheConfiguration cacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(5))
                .disableCachingNullValues()       
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer())
                )
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(jsonSerializer())
                );
    }
    ```

## Day343
#### 學習重點 : redis串接 - 快取流程與測試
- 快取的設計 ⭐⭐⭐⭐⭐
    - 我們目前已經將RedisCache配置好了，接下來只需要針對我們想要攔截的method加上 `@Cacheable(key=..., value=...)` 即可！
    - 而我第一個要處理的是Category的 `getTree` 問題！
    - 由於getTree是讀多寫少的method，因此很適合作為redis快取的對象，可以有效減少SQL重複連線、查詢的問題，且若日後分類樹規模越來越大，一次SELECT的目標也會變大，不適合短時間被重複請求（高併發）。
    - 實際寫法 : 
        ```java=
        @Cacheable(value = "categoryTree", key = "'all'")
        public Response<List<CategoryResponse>> getTree(){
            return getTreeS();
        }
        ```
        - 這邊的value跟key不是存進去的 `key:value`，而是 `{命名空間}:{key}`，因此結合Response會變成 `{Namespace}/{key}:{JSON}`。
    - 關於SpEL
        - 可以發現在 `key` 的指定中，也使用 `"'all'"` 這樣的包法，也就是很熟悉的SpEL語法！
        - 就跟PreAuthorize模式一樣，可以使用 `#id` 來取得method內部變數。但我目前不需要，只需要給一個key名稱即可。
- 快取測試 ⭐⭐⭐⭐⭐
    - 可以發現，第一次呼叫getTree時，耗時約500ms : 
    ![image](https://hackmd.io/_uploads/SktI3kweXg.png)
    - 接著到redis的cli輸入 `keys *` 查看當前記憶體中的Map : 
    ![image](https://hackmd.io/_uploads/rkev2yDxXl.png)
    - 會發現確實存下了該次Response。
    - 接著再打一次API : 
    ![image](https://hackmd.io/_uploads/HyBv31vgml.png)
    - BANG！時間變成7ms啦！
    - 由此可以知道，從「原本SQL連線 + SELECT + O(N) 組裝CategoryTree」到只需要經過O(1) HashMap的redis查詢確實差很多！

## Day344
#### 學習重點 : redis串接 - CacheEvict與redis-cli
- 關於CacheEvict ⭐⭐⭐⭐⭐⭐
    - 當我們更新某個項目時，如 `新增類別`，此時就會跟快取(假設剛好有人在更新前打了API且快取時效未過)中的內容產生差異。
    - 我們可以利用 `@CacheEvict` 來刪除快取中的資料，同樣的，我們可以指定value、key
    - 同樣地，value指的是Namespace，而key我們可以同樣使用SpEL，或者指定 `allEntries = true`，直接將該Namespace下的所有key刪除！
    ```java=
    @CacheEvict(value = "categoryTree", allEntries = true)
    public Response<CategoryResponse> createCategory(//...)
    ```
    - 接著可以發現當我先發一個GET存進快取後，建立新分類時，categoryTree內部的key就消失ㄌ！
        - 原本的 : 
        ![image](https://hackmd.io/_uploads/B1xZqY7deQg.png)
        - 發完POST更新分類樹後 : 
        ![image](https://hackmd.io/_uploads/rJboF7OlXx.png)
- 關於redis-cli ⭐⭐⭐⭐
    - 前兩天針對redis操作都是在redis-cli操作，而其跟一般的sh有何不同呢？
        - `sh` : 一般Linux的指令介面，指向其作業系統的終端機
        - `redis-cli` : 存在作業系統中的一個執行檔，對接redis系統
    - 而要直接進入redis-cli的話可以使用 : 
    ```=
    docker compose exec redis redis-cli
    ```
    - 但這邊就衍伸出一個問題 : 「Port是對外開放的，若他人可以連到我的Port進到redis-cli，不就可以肆意增刪redis嗎?」
    - 因此可以在 `compose.yml`加上一些參數！那這就留到明天再來做吧！

## Day345
#### 學習重點 : redis串接 - redis密碼設定
- 如何建立redis密碼 ⭐⭐⭐⭐
    - 在 `docker-compose.yml` 的redis service中加入
    ```=
    command: redis-server --requirepass <密碼>
    ```
    - 接著在test部分先進行登入測試 : 
    ```=
    test: ["CMD", "redis-cli", "-a", "<密碼>", "--no-auth-warning", "ping"]
    ```
    - 運行在我的Mall專案則可以針對env加上 `REDIS_PASSWORD` 連結到application。
    ```=
    SPRING_DATA_REDIS_PASSWORD: <密碼>
    ```
    - command是指「覆蓋service啟動時要執行的指令」，一般預設的redis在啟動時，不會帶有 `--requirepass`，因此是「無密碼」的啟動。
    - 若我們加上 `--requirepass <密碼>`，則可以對redis-cli加上一層保護層。
    - 當我們進到redis輸入指令時，就會被擋下來 : 
    ![image](https://hackmd.io/_uploads/B1v0t9KgXx.png)
    - 此時就必須輸入 : `AUTH <密碼>` 進行登入。

## Day346
#### 學習重點 : redis串接 - redis-cli指令
- redis-cli的指令可以幹嘛？ ⭐⭐⭐⭐⭐
    - 其實在一般開發中，幾乎不會以純redis指令在做事，但其還是有必要性 : 
        - 除錯、檢查
        - 了解指令內容應用到Java code
    - 像是我設計的快取key有時效性，就可以使用 `TTL <key>` 來查詢該key的到期時間。
    - 而之前在設計RedisConfig時，也有寫到RedisTemplate，這個部分就是針對我們想要使用redis指令在Java code時的設計。
- redis-cli常見指令 ⭐⭐⭐⭐⭐
    - `SET`、`GET`、`EXISTS`、`DEL`，SET在建立key時後面加上 `<VALUE>`，其餘接上`<KEY>`後即可執行 `取得`、`檢查`、`刪除`。
    - `EX` 後綴 : 若在 `SET <KEY> <VALUE>` 後加上 `EX <TIME>`，可以為key加上時效性（否則一般都是永久）。
    - `TTL <KEY>` : 可以查看一個key的有效時間
        - 若顯示 `-1` 表示永不過期，若顯示 `-2` 表示Key不存在。
    - `SCAN <INDEX> MATCH <KEY> COUNT <NUM>` : 由於 `KEYS *` 會列出所有key（儘管可以利用Namespace縮小範圍），但由於redis是單執行緒，因此不適合大批搜尋。因此有更好的辦法，也就是使用 `SCAN`，這有點像Pagination --> 分批搜尋，且可以加上關鍵字（Namespace），縮小範圍+分批搜尋。
        - 每次搜尋都會回傳下一個INDEX，以及目前INDEX所含有的KEY（看NUM填多少）。
        - 直到INDEX回傳0，表示掃描完畢。
    - `DBSIZE` : 檢查redis含有多少key。
    - `FLUSHDB` : 清除所有key。
 
## Day347
#### 學習重點 : redis串接 - RateLimit設計
- 如何設計？ ⭐⭐⭐⭐
    - 當我們想要在redis上自行建立一些機制，例如防止API被惡意攻擊，就可以自己設計 `INCREMENT+TTL` 去限制單一時間內可打API的次數。
    - 而這時，我們就需要自行設計redis指令的觸發邏輯，同時，也必須寫一個AOP掛在我們想要防止被攻擊的API身上，從而連接API與redis。
    - 因此若要設計此種功能，我們會需要幾個分工 : 
        - Exception設計
        - AOP設計
    - 前者很簡單，由於我專案Part2就已經抽離出Exception，因此只需要針對BusinessLogicErrorCode內部加上一個 `TOO_MANY_REQUESTS` 的成員即可。
    - 後者則要分為annotation與Aspect。
        - 針對annotation，我設計 `max`、`seconds` 兩個參數。
        - 藉由讀取max、seconds，Aspect就可以寫入相對應的TTL與count>max時拋出Exception的動作！
    - 由於今天小忙，所以留到明天再來實際寫code吧！

## Day348
#### 學習重點 : redis串接 - RateLimit完工
- 關於RateLimit的code設計 ⭐⭐⭐⭐
    - 昨天已經將思路寫好了，今天只需要應用於三個層面即可！
        - `Aspect` : 以StringRedisTemplate為主，發送Redis指令
        - `Annotation` : 設計 `@RateLimit(max=, seconds=)` 掛在端點上
        - `Exception` : 加上 `TOO_MANY_REQUESTS` 的業務邏輯Exception。
- Aspect設計 ⭐⭐⭐⭐⭐⭐⭐⭐
    - 後兩者比較沒有甚麼重點我就先跳過ㄌ
    - 先來看看Aspect應該如何設計？
    - 首先要先決定「請求過多時存入的key該叫甚麼？」
        - `rate_limit:<method_name>:<clientIp>`
        - 這樣可以有效分類成「哪個端點被呼叫」+「哪個ip重複呼叫」。
        - 因此我們會需要從HttpServletRequest當中提取ip，並且藉由annotation取得掛載的method_name。
    - 以下設定好key形式，並且取得RateLimit物件。
    ![image](https://hackmd.io/_uploads/ByozYITxQx.png)
    - 接著就是針對決定好的key，以StringRedisTemplate操作指令。
    ![image](https://hackmd.io/_uploads/ryMBF8pgXl.png)
    - `opsForValue` 是指要操作Redis「原生String型態」（其餘還有ForZSet、Hash..），後者 `increment` 則是指要「操作的指令」，最後放入要執行的「對象key」
- 實際測試 ⭐⭐⭐⭐
    - 先在 `[POST] /auth/login` 掛上 `@RateLimit(max=2, seconds=30)`
    - 接著實際打API : 
    ![image](https://hackmd.io/_uploads/HJgfns8pxml.png)
    - 打第三次時 : 
    ![image](https://hackmd.io/_uploads/B1e6oLplmg.png)
    - 成功！
- 資安問題 ⭐⭐⭐⭐⭐⭐⭐⭐
    - 其實這邊有個問題，由於我擷取客戶端ip是使用 `X-Forwarded-For`，並擷取該ip的第一段（實際長這樣 : `X-Forwarded-For: <客戶端IP>, <代理1 IP>, <代理2 IP>`）。
    - 但X-Forwarded-For可以直接在Header設置，因此我可以竄改clientIP，像我故意設定Header的X-Forwarded-For是8.8.8.1，接著在redis上呼叫，就會發現確實存了我設定的值！
    ![image](https://hackmd.io/_uploads/SJ7ZpUTeXg.png)
    - 這樣就會導致限流失效！因此必須要再找找看實務上是如何解決ㄉ！

## Day349
#### 學習重點 : redis串接 - 關於 X-Forwarded-For 與 getRemoteAddr
- 關於正確取得客戶端IP的選擇 ⭐⭐⭐⭐⭐⭐⭐
    - 昨天我嘗試使用客戶端IP作為key的一種獨特命名空間，但由於 `X-Forwarded-For` 是可以在Header被篡改的，因此不能代表正確的客戶端IP。
    - 因此在「沒有反向代理」的情況下，使用 `getRemoteAddr()` 會比 `X-Forwarded-For` 更好。
        - 原因 : 其抓的是TCP連線層的來源IP，在沒有代理情況下，來源IP就自然會是客戶端
            - 這與抓 `X-Forwarded-For` 的概念不一樣，`X-Forwarded-For` 是用來在「HTTP 層」傳遞原始客戶端、沿途Proxy IP清單的Header，而 `getRemoteAddr` 則是取得當前TCP連線IP。
            - 因此若連線路徑是 : `真實使用者IP ──(TCP連線 1)──[Nginx代理]──(TCP連線 2)── [Mall 後端]`。
            - 在後端使用 `X-Forwarded-For` 取得的是Nginx轉發的真實使用者IP。而使用 `getRemoteAddr` 取得的是Nginx本人的IP。
    - 在「有代理」情況下的選擇，同樣地，可以選擇使用 `getRemoteAddr`，但必須在 `application.properties` 當中加入 `server.forward-headers-strategy=NATIVE`，以下是這串配置可以做到的事 : 
        - 檢查「直連TCP IP」，檢查該IP是否存於受信任之IP清單中。
        - 若直連IP屬於Proxy且為受信任之IP，則檢查下一個代理IP是否受信任。
        - 直到檢查到不在受信任IP清單之IP就停下來作為getRemoteAddr的回傳值。
    - 以上檢查都是從 X-Forwarded-For 開始最右邊往左檢查。

## Day350
#### 學習重點 : redis串接 - JWT黑名單設計
- 完成昨天的IP轉發偽造問題 ⭐⭐⭐⭐
    - 根據昨天的分類，由於目前還處於本地部屬(未代理)的階段，因此在 `application.properties` 中，還不需要使用 `server.forward-headers-strategy=NATIVE`，所以先設定為NONE。
    - 而在RateLimitAspect中取得ClientIp的設計，可以選擇直接回傳 `getRemoteAddr`。
    - 等到上線時，也不需要更動到Aspect，只需要將NONE改為NATIVE即可！
- 關於JWT經logout後的設計 ⭐⭐⭐⭐⭐⭐
    - 由於目前logout只是將前端localstorage清除而已，實際上拿著舊token還是可以登入。
    - 因此我可以設定一個名單是 `當使用者打logout，但token尚未過期的token名單`，存進redis中（以JWT解析token剩餘時間作為TTL）。
    - 這樣當使用者拿舊token走SecurityContext時，我就可以透過查詢redis名單預先將該token擋下來，這樣也少了一次打DB的次數(找userDetail)
    - 設計思路 : 
        - 首先是先取得JWT payload層的jti，也就是token的UUID作為待會作為key的唯一辨識碼。
        - 接著設計 auth/logout機制，當使用者打logout時，先解析目前token的剩餘時間，若大於0，則找到jti並存進redis。
        - 最後在原本我設計的SpringSecurity當中，是對 `/auth/**` 進行放行，不確認authentication，但是關於logout還是需要，因此針對logout必須要求authenticated。
    - 明天再來設計，今天先這樣！

## Day351
#### 學習重點 : redis串接 - JWT黑名單實作完工
- 整體實作分工 ⭐⭐⭐⭐
    - 延續昨天的設計思路，今天實際把「JWT登出黑名單」落實到專案中，總共動了五個地方 : 
        - `JwtUtil` : 幫Token補上UUID (`jti`)，並提供取得剩餘時間與jti的方法
        - `UserService` / `UserController` : 新增 `[POST] /auth/logout` 端點，把登出Token寫進Redis
        - `JwtAuthenticationFilter` : 進SecurityContext前先查Redis黑名單攔截
        - `SecurityConfiguration` : 改成設置 `/auth/logout` 需要authenticated。
        - 前端 `index.html` : 登出時先呼叫後端API，再清掉localStorage（AI幫我做ww）
- JwtUtil擴充 ⭐⭐⭐⭐⭐
    - 為了避免把整串超長的Token當作Redis Key，我在 `sign()` 簽發時補上了 `.withJWTId(UUID.randomUUID().toString())`（原本預設jti是null，需要特別寫）
    - 另外新增了兩個工具method : 
        - `getRemainingMillis(token)` : 計算 `exp - now`，回傳剩餘有效毫秒數（若已過期則回傳0）。
        - `getJti(token)` : 取得該token的UUID。
- Logout端點與Redis寫入 ⭐⭐⭐⭐⭐
    - 在 `UserController` 新增 `[POST] /auth/logout` 接收 `Authorization` Header，並於 `UserResponseEnum` 補上 `SUCCESSFULLY_LOGOUT("109")` 維持專案的Enum規範。
    - 實際寫進Redis的邏輯如下 : 
    ```java=
    public Response<Void> logout(String rawToken){
        String token = JwtUtil.decode(rawToken);
        long remainingMillis = JwtUtil.getRemainingMillis(token);
        if (remainingMillis > 0) {
            stringRedisTemplate.opsForValue().set(
                    "jwt:blacklist:" + JwtUtil.getJti(token),
                    "1",
                    Duration.ofMillis(remainingMillis)
            );
        }
        return Response.of(UserResponseEnum.SUCCESSFULLY_LOGOUT);
    }
    ```
    - 只有當Token還沒過期（`remainingMillis > 0`）才需要放進Redis。
- Filter攔截與Security順序調整 ⭐⭐⭐⭐⭐⭐
    - 在 `JwtAuthenticationFilter` 中，先確認key有沒有在redis blacklist當中 : 
    ```java=
    if (Boolean.TRUE.equals(stringRedisTemplate.hasKey("jwt:blacklist:" + JwtUtil.getJti(token)))) {
        filterChain.doFilter(request, response);
        return;
    }
    ```
    - 只要命中，就進下一個Filter但不寫入 `SecurityContextHolder`，後面的Spring Security就會自動因為「未認證」而回傳 `401`，同時還省下一次打DB的動作。
    - 而在 `SecurityConfiguration` 由於原本有 `.requestMatchers("/auth/**").permitAll()`，Spring Security的規則是**由上往下匹配**的，因此必須把需要驗證的端點拉到最前面 : 
    ```java=
    .requestMatchers("/auth/logout").authenticated()
    ```
- 實際測試 ⭐⭐⭐⭐
    - 登入取得Token後呼叫logout，進到 `redis-cli` 查詢 `jwt:blacklist:*` 與 `TTL`，確認已寫入且正在倒數。
    ![image](https://hackmd.io/_uploads/S1NbGUWWQg.png)

## Day352
#### 學習重點 : redis串接 - 何謂ZSet？
- ZSet？ ⭐⭐⭐⭐
    - ZSet是Redis的一種資料結構，可以想成是 `HashMap+TreeSet` 的綜合版，一邊帶有 `<String, Double>`，同時每個value又做為Comparator的一種比較基準，且帶有 **不重複** 的特性，因此很適合拿來做排行榜！
    - 一般來說，會以「value 對 score」的方式來指名「ZSet元素 與 其排名」，舉個例子，「熱銷商品ID 與 商品熱銷排名」就是一種ZSet的實踐方式！
- ZSet的實踐方式 ⭐⭐⭐⭐⭐
    - 在ZSet當中管理了兩種資料結構，一種是ziplist，另一種是skiplist : 
        - ziplist : 就是一般的ArrayList，找資料時從頭開始掃，因此適用於**小型資料集**，時間複雜度O(N)，若資料量大，掃描就會變慢。示意結構 : `(商品A, 2分, 商品B, 5分, ...)`
        - skiplist : 採用LinkedList的方式，因此需要存pointer，但用於**大型資料集**，可藉由「分區資料」來省下查表時間，像是以下圖表所示 : 
        ![image](https://hackmd.io/_uploads/Bkoz0aMWXe.png)
        [圖源 : Why Redis Chose the Skip List for Its Sorted Sets (ZSET)](https://www.linkedin.com/pulse/why-redis-chose-skip-list-its-sorted-sets-zset-jisan-ahmed-uubdc)
        - 算是一種空間換時間（O(logN)）吧w
    - 關於ziplist被替換成listpack的部分 : 
      - 舊版 ziplist 為了支援「從後往前」倒著找資料，在每個節點「開頭」記錄「前一個節點」有多長 (`prevlen`)。
      - 因為 1 byte 最多只能記錄到 `253`，一旦前一個節點超過 `253 bytes`，`prevlen` 就會從 1 byte 膨脹成 5 bytes，連帶讓**這個節點自己也變胖 4 bytes**。
      - 如果原本有一排剛好 `250 bytes` 的節點，只要前面塞進一個大節點，就會害後面整排節點像骨牌一樣連鎖變胖（`250B -> 254B`），引發大量記憶體重新搬移，最壞情況會退化成 $O(N^2)$！
      - 而新版 listpack 則是改在每個節點的「尾巴」記錄「自己有多長」，不管前一個節點有多大！
      - 這樣一來，前面不管塞了多大的資料都不會影響後面，解決了連鎖更新問題；且倒著遍歷時，只要往左看一眼前一個節點尾巴寫的長度，一樣能精準跳轉回去！

## Day353
#### 學習重點 : redis串接 - 結合ZSet與TransactionSynchronizationManager
- 看看Redis與Transactional的設計 ⭐⭐⭐⭐⭐
    - 由於 `StringRedisTemplate` 的設計與JPA無關，因此在Transactional的method當中，不會有何時commit、rollback等規範。
    - 因此若我在Transactonal的method中寫了redis指令，是會馬上執行的！這就會產生一個問題 : 「該筆交易如果rollback，redis部分是無法撤銷的」。
    - 為了解決這個問題，我們必須將redis指令與Transactional建立關係，讓指令在正確commit後才會執行！
- TransactionSynchronizationManager ⭐⭐⭐⭐⭐
    - 這個類別就是用於Transactional的method中（若不在交易方法使用這個類別會報錯）。
    - 其使用ThreadLocal綁定在當前交易上，掌管該筆交易的狀態與生命週期。
    - 因此我們可以利用該類別來註冊一個動作，使其在commit後才執行！
    - 以下是範例 : 
    ```java=
    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
        @Override
        public void afterCommit() {
            // ...callback實作
        }
    });
    ```
- 關於ZSet的寫法 ⭐⭐⭐
    - 同樣是使用 `stringRedisTemplate`，但不是使用opsForValue，而是使用opsForZSet，且其中寫下 `key, value, delta`。
    ```java=
    for (OrderResponse order : orderList) {
        stringRedisTemplate.opsForZSet().incrementScore(
                "merchandise:sales:rank",
                order.getMerchandiseResponse().getId(),
                order.getQuantity()
        );
    }
    ```

## Day354
#### 學習重點 : redis串接 - 實測ZSet與存入情況
- ZSet的設計成果 ⭐⭐⭐⭐⭐
    - 透過昨天在method中寫入的 `TransactionSynchronizationManager` 指派aftercommit的ZSet指令，我們可以在一個order在正確commit完後將商品訂購數量加至該value對應的score上。
    - 接著我就要來驗證上述流程是否可行。
    - 因此我先針對不同商品下訂不同數量，接著進入redis-cli使用以下指令 : 
        - `TYPE merchandise:sales:rank` : 確認該key的type為ZSet。
        - `ZCARD <key>` : 查看該zset的value數量。
        - `ZREVRANGE <key> 0 9 WITHSCORES` : 取得前10名的value。
        - `ZREVRANGE <key> 0 -1 WITHSCORES` : 取得全部排名。
    ![image](https://hackmd.io/_uploads/BJk_zOr-Qe.png)
    - 由於這幾天太忙，所以暫緩進度owo。

## Day355
#### 學習重點 : redis串接 - ZSet熱銷排行GET端點設計思路
- 前言 ⭐⭐⭐
    - 昨天已經驗證完透過 `TransactionSynchronizationManager` 在訂單commit後將銷量寫進Redis的ZSet，接下來就要設計 `[GET] /products/hot` 來取得熱銷排行榜！
    - 今天先把整體的查詢流程擬好，明天再來實作！
- DTO與Enum ⭐⭐⭐
    - 先在 `MerchandiseResponseEnum` 新增 `SUCCESSFULLY_GET_HOT_RANKING("304")`。
    - 我應該會再新增一個DTO `HotMerchandiseResponse`，封裝一組 `MerchandiseResponse` : `salesCount`，讓前端可以直接顯示熱銷件數。
- 查詢流程與問題點 ⭐⭐⭐⭐⭐⭐
    - 儘管GET通常不會有太多問題，但還是要限制搜尋上限(pagination limit)
    - 蒐集所有商品ID成List，再使用 `merchandiseDao.findAllById(ids)`。
    - 由於MySQL的 `WHERE id IN (...)` **不保證回傳順序**，若直接回傳排行榜就會亂掉！
        - 解法 : 先把DB查回來的商品轉成 `Map<String, Merchandise>`，再照著原本Redis `tuples` 的順序去Map裡面依序取值組裝回傳。
        - 如果某個ID在Map裡找不到（商品已被刪除），就直接跳過避免NPE！
- 資料一致性 ⭐⭐⭐⭐
    - 當賣家透過 `MerchandiseService.deleteById()` 下架商品時，也要同時執行 `opsForZSet().remove("merchandise:sales:rank", id)`，把排行榜裡的該商品一起清掉，避免出現已下架的商品。

## Day356
#### 學習重點 : redis串接 - ZSet排行榜端點完工
- 實作內容綜整 ⭐⭐⭐⭐⭐
    - 延續昨天的設計流程，今天正式把 `[GET] /products/hot` 實作完啦~
    - 主要改動了 4 個部分 : 
        -  新增 `HotMerchandiseResponse`（包住 `MerchandiseResponse` 與 `salesCount`），並在 `MerchandiseResponseEnum` 補上 `SUCCESSFULLY_GET_HOT_RANKING("304")`。
        - getHotMerchandise : 
            - 限制 `limit` 上限（預設10、最高50）。
            - 用 `reverseRangeWithScores(SALES_RANK_KEY, 0, safeLimit - 1)` 拿到依分數高到低排好的 `TypedTuple`。
            - 收集全部商品ID後，用 `merchandiseDao.findAllById(ids)` 一次撈回，轉成 `Map<String, Merchandise>`。
            - 最後**照著Redis原本的 `tuples` 順序**去Map做對應後組裝回傳，找不到商品就自動跳過防NPE！
        - **資料一致性** : 商品下架刪除時，用 `opsForZSet().remove(SALES_RANK_KEY, id)` 移除排行榜殘留。
- 實際執行
    - 實際執行端點後可以得到以下成果 : 
    ![image](https://hackmd.io/_uploads/SJPRi2wbXx.png)

## Day357
#### 學習重點 : redis串接 - 何謂Lua腳本？
- 何謂Lua？ ⭐⭐⭐⭐
    - Lua 是一種**輕量、執行快**的嵌入式腳本語言。
    - 而在 Redis中，其原生就內建了 Lua 執行引擎，因此我們可以將一坨Redis指令打包成Lua腳本，一次執行完畢。
- 為什麼Redis要搭配Lua腳本？ ⭐⭐⭐⭐⭐⭐
    - 回顧前面做的 `RateLimitAspect` 限流：原本在 Java 裡是先送 `INCR`、再送 `EXPIRE`（兩次獨立的網路請求）。
    - 若執行完 `INCR`（此時TTL尚未設定，預設-1）伺服器就斷線，導致 `EXPIRE` 沒送到，該 IP 就會因為永遠不過期而被**鎖死**！
    - 改用 Lua 腳本可以一次解決兩大問題 : 
        1. 原子特性 : Redis 單執行緒會一口氣把整段 Lua 腳本執行完畢，中間絕不會被其他請求插隊，也不會只執行一半。
        2. 減少網路傳輸 : 把原本2次網路請求壓縮成1次，效能更快！
- 限流Lua腳本長什麼樣？ ⭐⭐⭐⭐
    ```lua=
    local count = redis.call('INCR', KEYS[1]) -- Lua的陣列是從1開始
    if count == 1 then
        redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
    end
    return count
    ```
    - 今天先搞懂 Lua 在 Redis 裡的定位，明天再透過 Spring 的 `DefaultRedisScript` 實際整合進 `RateLimitAspect`！

## Day358
#### 學習重點 : redis串接 - Lua腳本整合進限流
- 關於Lua腳本應用到限流的設計 ⭐⭐⭐⭐⭐
    - 首先是原本使用的 `stringRedisTemplate.opsForValue().increment...`，這種設計直接對某型態做某動作，但由於腳本本身是一指令集，不適用於opsFor..的操作，因此會改成使用 `stringRedisTemplate.execute...`，後面放入Lua腳本，以及Lua需要的參數。
    - 昨天已經完成Lua腳本的設計，現在我會需要先引入Lua腳本，這邊使用了Redis的Script來存取，並以static只讀取一次來避免多次讀腳本的問題。
    ![image](https://hackmd.io/_uploads/By9p8h9Zme.png)
        - 這邊很酷的是，Redis存取整數的格式64 signed bit，對應到Java就是Long，因此要設為Long才不會報錯。
    - 接著就是在RateLimit改掉原本設計的ops，換成execute版本 : 
    ![image](https://hackmd.io/_uploads/rJ66L2q-7e.png)

## Day359
#### 學習重點 : redis串接 - 快取三大問題
- 前言 ⭐⭐⭐
    - Redis 的實作也差不多完成ㄌ（快取、CLI、限流、Lua、JWT blackList、ZSet），今天來整理一下我之前在網路上看到的幾個redis常見問題！
- 快取穿透（Cache Penetration） ⭐⭐⭐⭐⭐
    - **狀況**：請求一個 **Redis沒有、MySQL也不存在的資料**，因為查不到就不會寫進快取，導致每筆請求都直接穿過 Redis 砸向 MySQL。
    - **解法**：
        1. 查無資料時也將該key塞一個 `""` 進 Redis，並給極短的TTL。
        2. 進 Redis/DB 前先擋掉不合法的 ID 格式，先確認參數格式再走快取/DB。
        3. Bloom Filter：利用雜湊先粗判一個ID是否有機會有資料，再進行DB，這比給空字串還要省空間。
- 快取擊穿（Cache Breakdown） ⭐⭐⭐⭐⭐
    - **狀況**：針對**熱門 Key**，在 **TTL 剛好過期的那一毫秒**湧入大量請求，大家同時 Cache Miss 並衝進 MySQL 重建同一份快取。
    - **解法**：
        1. 只有第一個搶到鎖的請求能去查 DB 重建快取，其餘請求等待快取建立後取得快取資料。
        2. Redis 不設真實 TTL，改在 Value 內多存一個 `expireTime` 欄位；過期時先照常回傳舊資料，同時另開背景執行緒更新快取。
- 快取雪崩（Cache Avalanche） ⭐⭐⭐⭐⭐
    - **狀況**：大量不同的 Key 在同一時間集體過期，或者 **Redis 伺服器整個掛掉**，導致所有流量瞬間全砸向 MySQL。
    - **解法**：
        1. 隨機TTL：改成 `30 分鐘 + 隨機 1～5 分鐘`，打散過期時間。
        2. 部署改採多點分流打散資料、哨兵機制去決定Master，保持Redis穩定性。
        3. 多級快取：搭配本機快取與已經實作的 `@RateLimit` 限流保護 MySQL。

## Day360
#### 學習重點 : 專案部署 - .env設定
- 前言 ⭐
    - redis的部分我相信我也實作了不少功能，似乎可以來準備收尾專案Part-4ㄌ，同時也是學Java系列收尾！ ⭐⭐⭐⭐
- 關於部署後上傳至Github的env設定
    - 由於我的密碼(DB、Redis...)以往都是明文放在 `application.properties`，但實際上專案推上Github後，會以 `.env` 來放敏感資訊，並配上 `.gitignore` 讓專案推上去自動過濾掉敏感檔案。
    - 而在 `application.properties` 以及 `docker-compose.yml` 中，就可改以 `${placeholder}` 來抽離敏感資訊，同時在 `.env` 填入對應資訊即可！
    - 所以從docker部屬到專案上線，可以總結幾個步驟 : 
        1. `.env` 設定資訊
        2. docker部署時取出env資訊替代placeholder
        3. 專案容器啟動後，將資訊寫進該容器的環境變數
        4. application.properties取得容器環境變數
    - 基本上會長這樣 : 
    ![image](https://hackmd.io/_uploads/B1eIGEpbmx.png)

## Day361
#### 學習重點 : 專案部署 - 從dev到prod的須知
- 關於dev到prod的須知 ⭐⭐⭐⭐⭐⭐
    - 一般來說在開發/測試時，我們會在主機開port連進docker內部的某個port，像是「`6379:6379`、`3307:3306`」等，但在正式版中，我們通常不會將這些port直接開放給外部做連線（只在docker內部網路互通）。
    - 在我的專案中，以mall為主要出口，允許外部port連進來，其餘服務redis、mysql就只做區域連線。
    - `docker-compose` 修正 : 
        - 一般來說 `docker-compose` 用於正式版，而至於需要做測試時開放給外部連的port，可以另外開一個 `docker-compose.override`，屆時使用 `docker-compose up -d`，就會自動將兩者合併！
        - 在 `docker-compose` 中，移除內部服務的外部port部分，將這部分改到 `docker-compose.overrdie`！
    - 在正式版執行與本機測試版執行的時候，執行compose指令會不同 : 
        - 正式版 : `docker compose -f docker-compose.yml up -d`
        - 測試版 : `docker compose up -d`
        - -f指定的是要compose的依據file是哪個
    - `show_sql` 修正 : 
        - 在測試版中，當我每次做query時，都會將sql log印在terminal上，這在正式版必須要關掉，否則會被洗版，因此我們會在 `.env` 將show_sql改為false。
    - `FORWARD_HEADERS_STRATEGY` 修正 : 
        - 前一個禮拜，我有做過關於X-Forwarded-For與getRemoteAddr的設計差別，最後選用的是getRemoteAddr配上`FORWARD_HEADERS_STRATEGY=NONE` 的設計，但之前都在本地端，因此先將其設為了NONE，現在要模擬上線的話則必須改為NATIVE！
- 實際上線看看 ⭐⭐
    - 查看redis與sql確實都顯示 `port/tcp`，表示走內網，而mall本身則是 `0.0.0.0:8080->8080/tcp`，表示提供外網連入。
    ![image](https://hackmd.io/_uploads/HkWuIOC-7l.png)
    - 實際打API也確認沒有sql_log出現拉～

## Day362
#### 學習重點 : 專案部署 - GCP VM部署
- 流程 ⭐⭐⭐⭐⭐
    - 本文參考來源 : [古古的後端筆記 - 終身免費的 VM 服務！Google Cloud 免費方案分享](https://kucw.io/blog/gcp-free-tier/)
    - 要將一個專案部署到VM上，通常會需要有幾個步驟 : 
        - 建立一個VM，在其中建置docker環境
        - 專案丟到Github上
        - 在VM中git clone專案
        - cd專案後執行docker compose
- VM ⭐⭐⭐⭐⭐⭐⭐
    - 由於Google Cloud有提供免費額度的VM，因此在主機配置上就單純選用 `us-central + 1GB RAM + 20GB硬碟`，反正只是練習部署看看w。
    - 啟用VM後進入VM的linux介面（透過ssh連接），下載git與docker。
    - 由於RAM過小，可以先在硬碟中開一塊swap區，存放RAM放不下的資料，以免RAM炸開，安穩度過Build image的高峰期。
- Mall專案push ⭐⭐⭐⭐⭐⭐⭐
    - 透過我前幾天加入的部署設計（`.env` 抽離敏感資訊，不推上github，只留 `.env.example`）
    - 在VM中抓取github專案（因為我是設計成private的專案，所以要加Github access token作為password登入）
    - 在VM進入專案後，將 `.env.example` 複製到 `.env` 中，並將內部範例改成自己的敏感資訊，讓docker-compose可以抓到這些資訊。
    - 這樣連結github比直接透過GCP的介面上傳還要好，因為可以版本控制，隨時更新。
    - 另外要注意在compose的時候，要注意不要使用到 `docker-compose.override`，因為這個是屬於本地測試時的設計（開啟外網連入內部服務）。
- 防火牆設定 ⭐⭐⭐⭐⭐⭐⭐
    - 由於VM建立時，以最小化資安，會擋掉除了ssh需要連線的22 port，因此我針對mall專案開的外部port 8080其實也會被擋掉，所以我需要在GCP當中開一個新的防火牆規則，讓外部可以訪問到VM的8080 port。
    - 不過另外一個方法是由於在建立VM時會開啟「HTTP/HTTPS」的80 port，所以也可以直接在docker-compose中將原本連到mall專案的8080改成80，就不用再特別新增一個防火牆規則了！
- 實際上線連進去看看 ⭐⭐⭐
    - 透過 `http://<VM-IP>:8080`，就可以進到我的Mall系統拉！
    ![image](https://hackmd.io/_uploads/rJlAnqyM7e.png)

## Day363
#### 學習重點 : 專案部署 - 加入 Nginx 反向代理
- 前言 ⭐⭐⭐
    - 昨天把 Mall 專案成功部署到 GCP VM 跑起來了，不過當時是直接把 `app` 的 `8080` port 對外暴露，網址也都要多打一個 `:8080`。
    - 加上之前有設好 `FORWARD_HEADERS_STRATEGY=NATIVE`，如果沒有真的在前面掛一層反向代理，這個設定其實等於還沒真正派上用場w。
    - 因此今天就趁著最後收尾，在 `docker-compose` 裡幫專案加上 **Nginx**！
- 為什麼要加 Nginx？ ⭐⭐⭐⭐⭐
    - 減少對外開放Port：讓 `mall` 退回Docker內網，只讓 `nginx` 對外開標準的 `80` port（這邊原本就允許http/https，因此可以對80做訪問），網址直接輸入 `http://<VM-IP>` 就能連入。
    - `FORWARD_HEADERS_STRATEGY=NATIVE` 派上用場：線上環境幾乎都是「反向代理 → Spring Boot」，由 Nginx 把真實來源 IP 寫進 `X-Forwarded-For`，後端才能還原使用者 IP，讓 `@RateLimit` 的限流正常抓到真實 IP（而不是 Nginx 容器的內網 IP）。
    - 幫後端擋掉部分惡意流量：由於GCP VM只有1GB RAM，Nginx可以用極低的記憶體在外層幫忙擋掉過大的異常請求（如設定 `client_max_body_size 10m`）與緩衝慢速連線，保護系統的執行緒。
    - **預留未來擴充空間**：之後如果買網域想上 HTTPS（SSL 憑證）、開 `gzip` 壓縮，或開多個 `app` 做負載平衡，都可以直接在 Nginx 層處理，完全不用動到 Spring Boot 程式碼。
- 新增 `nginx/nginx.conf` ⭐⭐⭐⭐⭐⭐
    - 主要是設定監聽 `80` port，並把請求 `proxy_pass` 給 Docker 同一個網路下的 `http://app:8080`，同時把關鍵的 Header 轉發過去：
    ```nginx=
    server {
        listen 80;
        server_name _;

        client_max_body_size 10m;

        location / {
            proxy_pass http://app:8080;

            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-Host $host;
            proxy_set_header X-Forwarded-Port $server_port;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
    ```
- 調整 Docker Compose（維持 dev / prod 分離） ⭐⭐⭐⭐⭐
    - **`docker-compose.yml`（正式版）**：
        - 把 `app` 原本的 `ports: "8080:8080"` 改成 `expose: ["8080"]`，只對同一個 Docker 內網開放（其實redis、mysql本身在docker-compose中也有隱含的expose，寫在其中各自的Dockerfile中，一般來說在docker-compose中寫expose只是一種mark）
        - 新增 `nginx` 服務（`nginx:alpine`），對外開 `80:80` 並掛載 `./nginx/nginx.conf`。
        ```yaml=
          app:
            build: .
            expose:
              - "8080"
            # ...省略...

          nginx:
            image: nginx:alpine
            ports:
              - "80:80"
            volumes:
              - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
            depends_on:
              - app
        ```
- 上線與驗證重點 ⭐⭐⭐
    - 確認 VM 上 `.env` 的 `FORWARD_HEADERS_STRATEGY=NATIVE`、`JPA_SHOW_SQL=false`，且 GCP 防火牆已開啟 HTTP（`80` port）。
    - 重新部署：`docker compose -f docker-compose.yml up -d --build`
    - 驗證方式：
        1. 直接用 `http://<VM-IP>` 進入商城與 Swagger UI（不加 `:8080`）。
        2. 打一次有掛 `@RateLimit` 的 API，進 Redis 查看限流 Key 紀錄的是不是自己的真實外網 IP（而非 `172.x.x.x`）。
    - 實際測試 : 
        - 實際打一遍只帶有VM-IP的網址，搭配RateLimit的login，可以得到以下成果
        ![截圖 2026-12-29 上午9.30.44](https://hackmd.io/_uploads/SkmBCtxz7g.png)
        - 且redis有確實存取使用者IP！

## Day364
#### 學習重點 : 專案Part-4總結
- 總結專案Part-4 ⭐⭐⭐⭐
    - 由於明天是最後一天，我想要回顧一下這整年的經歷，所以把專案部分提前一天結束！
    - 這次專案共分為幾個部分：
        - Docker - 從Image到Container、建立Dockerfile、走過docker compose建置流程、專案初始化資料
        - Redis - 從部署Redis進Docker到連結上專案、spring引入redis並做configuration、ops、客製化execute、Lua腳本、限流
- Docker整體回顧 ⭐⭐⭐⭐⭐⭐
    - 關於Container : 
        - 藉由Dockerfile設計打包流程（包含Port宣告）讓專案建置成Image檔，其中預先fetch dependency，一來是Portable，二來是Stable。
    - 關於docker-compose : 
        - 先是在每個Container注入相對應的環境變數，再來是串連Containers，除了設計啟動順序，還需要做healthcheck，最後是設定volumes以確保資料持久。
    - 關於初始化（data、schema）: 
        - 專案只負責對資料庫做CRUD，在做這些動作之前需要建立起目標，因此必須要先把table跟initial value建起來，schema先建table，data再塞資料。
- Redis整體回顧 ⭐⭐⭐⭐⭐⭐⭐
    - 關於引入與 Configuration :
        - 在Docker加入Redis後，我們要在Spring裡對 `RedisTemplate`做config，同時可以搭配Spring Cache來玩快取。
        - 這邊也要注意在 `RedisConfig` 做配置時，不能直接改全域的 `ObjectMapper`，而是另外獨立一個 JsonSerializer，才不會把原本 MVC設定的東西搞壞w。
    - 快取、黑名單、ZSet 排行:
        - **分類樹快取**：針對「讀多寫少」的分類樹加上 `@Cacheable`，更動時再以 `@CacheEvict(allEntries = true)` 清掉，減少DB連線次數。
        - **JWT黑名單**：登出時把 token 的 `jti` 搭配動態 TTL 塞進 Redis，這樣在 `JwtAuthenticationFilter` 就能直接攔截，不用每次都進DB查。
        - **ZSet排行**：為了避免訂單交易還沒成功就先加銷量，還特別用 `TransactionSynchronizationManager.afterCommit()` 確保commit後才更新，在查詢時也配合 `findAllById` 批次撈資料再重排，順便避開 N+1 問題！
    - **限流、Lua 腳本與客製化 `execute`** :
        - 透過自訂 `@RateLimit` + AOP 來保護 API，一開始是用 `ops` 分別做 `INCR` 跟 `EXPIRE`，但這不具備原子性，萬一中間斷掉 key 就變永不過期ㄌ。
        - 所以最後改成寫 **Lua 腳本**，透過 `execute` 丟給 Redis 一次執行完，徹底解決原子性問題。
- 部署與收尾回顧 ⭐⭐⭐⭐
    - 把原本寫死的密碼抽進 `.env` 並透過 `.gitignore` 隔離，再用 `docker-compose.override.yml` 把開發環境跟正式環境的 port 分開看。
    - 最後把系統丟上 **GCP** 同時掛Nginx保護port。
- 小結 ⭐⭐⭐
    - 從原本只在本機的 `mvn spring-boot:run`，到現在能自己包 Docker、接 Redis 系統、掛 Nginx 部署上雲端，Part-4 總算是漂亮收官ㄌ！
    - 明天就是今年最後一天啦～～

## Day365
#### 學習重點 : 最後一天 - 歷程心得與未來發展
- 心得 ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - 先讓我吶喊一下，阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿阿！！
    - **我竟然真的做到了！！！**
    - 好難想像我做到了！說真的，我一直覺得我會失敗，害怕哪天會因為考試、社交、生病等等原因而無法延續我的學習連勝。
    - 還記得為了保持學習，特地在出去玩的時候還要背一台電腦，雖然是有點自找苦吃了啦ww，但就是覺得必須做到我年初發下的誓言，如今也算是熬過來了！
    - 這365天中，有些日子是因為對新知識充滿好奇而學習，有些日子是因為專案做到一半，迫不及待想把功能做完，當然也有些日子單純是因為今天還沒寫筆記，所以不得不打開電腦ww。
    - 尤其是到了後期，說真的，有時候打開電腦就開始頭痛了ww，但為了連是不得不做QAQ
    - 還記得今年初在做Java基本語法學習時，我時常在想，我接下來還有什麼可以學？
    - 現在看來，我還是太淺了ww，一個Spring Boot就耗掉我一整年了，甚至還只碰到了很基本的使用方式，內部原理那是一竅不通。
    - 好啦，心得講太多了，先來回顧一下自己的歷程！
- 年度學習回顧 ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - 我想好像也不用特別把歷程內容全部寫出來，稍微屢一下流程就好了w，畢竟真要寫的話，可能又要多開一篇HackMD了🤣。
    - 先來綜整一下我今年所學習到的東西：
        - **Java 基礎語法與物件導向（OOP）**
            - 基本資料型態、運算子、流程控制、迴圈、陣列
            - Class、Object、Constructor、Access Modifiers
            - 封裝（Encapsulation）
            - 繼承（Inheritance）
            - 多型（Polymorphism）
            - 抽象（Abstraction）
            - Interface、Abstract Class、Inner Class
            - Generics、Varargs、Type Erasure
        - **Java 核心 API**
            - java.lang、java.util
            - Object、Enum、Record、Void
            - String、StringBuilder、StringBuffer
            - Collections Framework
            - ArrayList、LinkedList、HashMap、HashSet、Deque
            - Iterator、Iterable、Comparable、Comparator
            - Optional、Collectors
        - **Functional Programming**
            - Lambda Expression
            - Method Reference
            - Functional Interface
            - Function、Consumer、Supplier、Predicate
            - Stream API
            - Mapping、Filtering、Grouping、Reducing、Partitioning
        - **Java 底層原理與執行環境**
            - JDK、JRE、JVM
            - Java Bytecode
            - HotSpot JVM、JIT Compiler
            - Runtime Data Area
            - Garbage Collection（GC）
            - Reflection、Annotation
            - Java Native Interface（JNI）
            - Java Platform Module System（JPMS）
        - **資料結構**
            - Array、Linked List
            - Double Linked List實作
            - Stack、Queue、Deque
            - Hash Table、Hash原理
            - 集合之間的效能與使用情境比較
        - **Java IO 與例外處理**
            - File、InputStream、OutputStream
            - FilterStream、BufferedStream
            - Reader、Writer
            - Serialization、Deserialization
            - Try-with-resources
            - Checked Exception、Unchecked Exception
            - Custom Exception、Exception Handling
        - **多執行緒與並行處理（Concurrency）**
            - Thread、Runnable、Callable
            - Executors、ExecutorService、Future
            - synchronized、volatile、Lock
            - 可見性（Visibility）
            - 原子性（Atomicity）
            - Race Condition、Deadlock
            - 非同步任務處理
        - **Java Web 開發**
            - Jakarta EE
            - Apache Tomcat
            - Servlet、JSP、JSTL
            - Session、Cookie
            - HTTP Request、Response、Status Code
            - RESTful API
            - MVC架構
        - **Spring Framework**
            - Spring Boot
            - IoC、DI、Bean生命週期
            - AOP（Aspect-Oriented Programming）
            - Spring MVC
            - Spring JDBC
            - Spring Data JPA
            - Spring Security
            - Spring Scheduling
            - Spring Cache
            - ControllerAdvice、全域例外處理
        - **資料庫與資料管理**
            - SQL、CRUD
            - ORM、Entity、Repository
            - JPQL
            - Entity關聯設計
            - Cascade、FetchType
            - Pageable、分頁查詢
            - N+1 Problem
            - Transaction、Rollback
            - Optimistic Lock、Retryable
            - 資料一致性問題
        - **身分驗證與權限管理**
            - JWT（JSON Web Token）
            - BCrypt
            - Authentication、Authorization
            - SecurityContext、SecurityFilterChain
            - UserDetails、AuthenticationProvider
            - Method Security、PreAuthorize
            - PermissionEvaluator
            - 角色與權限管理
            - JWT黑名單機制
        - **軟體架構與設計**
            - Controller-Service-DAO分層架構
            - DTO、Entity、Request、Response
            - Builder Pattern
            - Strategy Pattern
            - Method Chaining
            - MapStruct、BeanUtils、Lombok
            - 共用邏輯抽離、程式碼重構
        - **系統整合與中介軟體**
            - Apache Kafka
            - Redis
            - Lua Script
            - ShedLock
            - Cron Expression
            - Spring Mail
            - Webhook
            - 第三方金流API串接
        - **快取與系統效能**
            - Cacheable、CacheEvict
            - RedisTemplate、Redis Serializer
            - TTL、ZSet
            - Rate Limit（限流）
            - 快取穿透、快取擊穿、快取雪崩
            - 熱銷商品排行榜
            - 超賣問題與並行控制
        - **測試與開發工具**
            - Unit Test
            - JUnit、Mockito
            - Assertion
            - Swagger / OpenAPI
            - Maven
        - **容器化與雲端部署**
            - Docker Image、Container
            - Dockerfile
            - Docker Compose
            - Volume、Health Check
            - Environment Variables
            - 開發環境與正式環境配置
            - GCP Compute Engine（VM）
            - Nginx Reverse Proxy
        - **Java 證照考題練習**
            - Java Foundation
            - Java OCA
            - Java OCP
            - 各種奇奇怪怪的Java語法陷阱以及編譯問題ww
        - **Minecraft Plugin 開發**
            - Minecraft PaperMC
            - Event Listener
            - Inventory GUI
            - ItemStack
            - Brigadier、Command Tree
            - Adventure API、TextComponent
            - Configuration、YAML
            - MiniMessage
            - Vector
            - Dialog
            - Scheduler
    - 等等...，怎麼整理完好像有點多www。
    - 當然，上面列出來的東西並不代表我全部都精通了，有些只是淺淺接觸，有些是專案實作過，有些則是為了理解其他技術而特地去研究的。
    - 甚至現在隨便挑幾個出來問我，我可能還要回來翻一下自己的筆記🤣。
    - 不過這也正是我當初寫筆記的目的之一啦，至少忘記的時候還知道要去哪裡找！
    - 現在回頭去看時間軸，才發現我的學習路線真的有夠隨便ww。
    - 原本是想說學完Java基本語法後，就可以開始做一些自己想做的東西了，結果做到一半發現自己什麼都不會，又跑回去補Java，補完Java又跑回來做專案，做完專案又發現自己還有東西不會。
    - 就這樣來來回回了一整年ouo。
- 今年的實作成果 ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - **Spring Boot 使用者資料管控－電商系統**
        - 這應該算是我今年花最多時間，也是最有成就感的一個專案了！
        - 最初只是想說，既然學了Spring Boot，好像得做個實作，結果一做就是一年。
        - 結果不知道為什麼，做著做著就變成一個電商系統了，而且還一路做到年底，這個小專案到底哪裡小了ww。
        - **Part-1（Day63～80）－使用者資料管控**
            - 使用者註冊、登入
            - JWT Token生成與驗證
            - BCrypt密碼雜湊
            - 忘記密碼、臨時密碼
            - Email寄送
            - 刪除帳號
            - 全域例外處理與統一Response格式
        - **Part-2（Day111～156）－電商系統建立**
            - Spring Data JPA導入
            - 商品與分類管理
            - 商品上下架、分頁查詢
            - 使用者角色與權限管理
            - 購物車系統
            - 訂單系統
            - 綠界金流API串接
            - Webhook
            - Transaction與Rollback
            - Kafka非同步寄信
            - AOP身分驗證與權限控管
        - **Part-3（Day215～265）－系統架構與功能完善**
            - Spring Scheduling定期任務
            - 未付款訂單自動處理
            - ShedLock分散式排程鎖
            - Spring Security導入
            - 自訂權限驗證機制
            - 非同步執行緒身分處理
            - 購物車與訂單功能完善
            - 通知系統
            - 使用者個人資料管理
            - 管理員與賣家後台
            - MapStruct資料轉換
            - Swagger API文件
            - 樂觀鎖與超賣問題處理
        - **Part-4（Day334～364）－效能優化與雲端部署**
            - Docker容器化
            - Docker Compose環境建置
            - 資料庫初始化
            - Redis導入
            - 商品分類樹快取
            - API限流機制
            - JWT黑名單
            - ZSet熱銷商品排行榜
            - Lua Script原子操作
            - 環境變數與正式環境配置
            - GCP VM部署
            - Nginx反向代理
        - 四個階段的專案實作加起來的學習天數就有146天，還沒算上中間為了專案而特地跑去學習的其他東西，難怪我一直覺得這個專案怎麼做都做不完ww。
        - 而且我覺得最有趣的地方，是同一個功能在不同時期的我眼中，會有完全不同的實作方式。
        - 身分驗證也是，從一開始自己解析JWT，到後來使用AOP抽離驗證流程，最後又把整套機制整合進Spring Security。
        - 每隔一段時間回頭看以前寫的Code，都會有一種「阿我當初到底在寫什麼東西？」的感覺ww。
        - 不過換個角度想，能夠發現以前的自己哪裡寫得不好，應該也代表自己有在進步吧！
    - **Minecraft Plugin 開發（Day302～333）**
        - 其實當初促使我學習Java的其中一個原因，就是想要自己寫Minecraft插件！
        - 結果我竟然繞了302天才回到Minecraft的懷抱，這到底是什麼神奇的學習路線www。
        - 這次從以前接觸過的Spigot轉向PaperMC，重新認識Minecraft伺服器的插件開發方式。
        - 從最基本的事件監聽、GUI介面、指令註冊，到Brigadier指令樹、MiniMessage、Configuration以及Scheduler。
        - 最後也實際做出了一個清道夫插件，將前面學習到的部分功能整合起來！
        - 雖然沒有做出什麼驚天地泣鬼神的大型插件，但能夠回到當初想學習Java的起點，還是挺開心的ouo。
    - **個人學習網站**
        - 將自己的學習筆記整理並放到GitHub Pages上。
        - 提供章節目錄、筆記搜尋、進度儀表板以及知識綜整等功能。
        - 方便未來的自己回來查找以前學習過的內容，也希望能夠幫助到其他正在學習Java的人！
        - [⭐ 點我前往個人學習網站 ⭐](https://learning-official.github.io/)
    - **Java Wrapped 2026**
        - 既然Spotify每年都有年度回顧，那我的Java學習歷程怎麼可以沒有自己的年度回顧呢ww。
        - 所以我也部署了一份屬於自己的Java年度回顧，將這一整年從Day1到Day364的學習內容整理起來，順便配上了一點輕鬆的Jazz音樂。
        - 有興趣的大家可以去看看！
        - [🎵 點我前往 Java Wrapped 2026 🎵](https://learning-official.github.io/wrapped/)
- 這一年帶給我的改變 ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - **從不知道要學什麼，到發現根本學不完**
        - 年初的我還在煩惱，Java基本語法學完之後還有什麼東西可以學？
        - 年底的我則是在煩惱，到底還有多少東西是我沒學過的🤣。
        - 光是一個Spring Framework就能延伸出一大堆不同的技術，更不用說資料庫、網路、作業系統、分散式系統、雲端服務等等。
        - 現在想想，想要把一門程式語言以及它周遭的生態系全部學完，根本就是一件不太可能的事情ww。
    - **逐漸培養自主學習的能力**
        - 我覺得這應該是今年最大的收穫之一。
        - 從一開始需要知道下一個章節該學什麼，到後來可以透過自己遇到的問題，去尋找相關的技術以及解決方案。
        - 而且很神奇的是我可以每次決定的方向竟然真的被我誤打誤撞走對了。
- 這一年尚未完成的事情 ⭐⭐⭐⭐⭐
    - 雖然前面列了一大堆東西，但其實還是有很多原本想研究，最後卻沒有時間研究的內容。
    - 像是：
        - Gradle
        - JVM更深入的底層實作
        - Native Method與C++
        - Spring Framework內部原理
        - 更完整的單元測試與整合測試
        - 資料庫效能優化與索引設計
        - 系統設計與分散式架構
        - CI/CD與自動化部署
        - 系統監控與Log分析
        - 更多Minecraft Plugin的實作
    - 不過我想，這些東西就先留給未來的自己吧ww。
    - 如果要等到所有想學的東西都學完才肯結束這個系列，那我可能要寫到Day3650了。
- 未來發展 ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐
    - **關於明年的學習方式**
        - 我想，下一年我應該不會再採用這種方式學習ㄌ。
        - 主要是一整年下來真的太緊繃了，有時候明明已經很累了，卻還是會因為今天的學習進度尚未完成而感到壓力。
        - 而且到了後期，有時候甚至會分不清楚，自己究竟是因為想要學習而打開電腦，還是單純為了維持學習連勝才打開電腦。
        - 所以我想要給自己多一點彈性，也留一點時間好好休息、出去玩以及做一些其他有興趣的事情。
        - 而且我還是個大學生欸，總不能整個大學生活都在寫Java吧www。
    - **52週學習計畫**
        - 目前的想法是，下一年想要嘗試看看以「週」為單位來進行學習。
        - 每一週可以選擇一個自己感興趣的主題，主題之間可以完全沒有關聯，甚至可以跨出程式設計的領域。
        - 但希望每一週結束時，都可以留下一個屬於自己的小成果。
        - 可能是一個小工具、一個網頁、一個遊戲、一個插件、一篇技術研究，甚至只是一個成功驗證自己想法的小實驗。
        - 如果遇到比較大型的專案，也可以拆成好幾週來完成，每一週設定一個小目標就好了。
        - 這樣一來，我就可以自由安排一個星期中的學習時間，也不用再為了出去玩而特地背一台電腦了🤣。
        - 至於最後會不會真的採用這個方式，就讓我再思考一下下w。
    - **關於作品與專案**
        - 由於我目前還是個大學生w，接下來應該還是會偏向多做一些作品以及專案。
        - 這一年花了很多時間學習各種技術，下一步我想要試著把這些技術應用在更多不同的情境中。
        - 希望未來可以從一個想法開始，自己規劃需求、設計架構、實作功能、測試、部署，最後做出一個真正有人願意使用的東西。
        - 當然，如果有機會的話，也希望可以嘗試看看與其他人共同開發專案，畢竟自己一個人寫Code跟團隊協作應該又是完全不同的體驗。
    - **關於AI**
        - 再來就是，我想要多關注一下AI的發展了ww。
        - 說真的，我這一年其實用到AI的機會並沒有想像中那麼多，對於AI圈也沒有太大的關注，讓我看起來好像原始人www。
        - 明明其他人已經在玩AI Agent了，然後我還在研究Java物件到底是怎麼被建構出來的ww。
        - 未來想要嘗試看看：
            - AI API串接
            - AI Agent
            - AI輔助程式開發
            - AI後端系統的整合
            - 自動化工具的應用
        - 同時也希望自己能夠保有獨立思考以及判斷程式碼正確性的能力，畢竟AI寫出來的Code，最後還是得由自己去理解、驗證以及維護。
    - **關於Java**
        - 至於Java的部分，雖然這個365天的學習系列即將結束，但我想我應該還是會繼續使用它。
        - 畢竟都花了一整年的時間培養感情了，現在直接把它丟掉好像也說不太過去ww。
        - 未來如果有遇到值得研究的技術、專案上的問題，或是突然對某個底層原理產生興趣，應該還是會繼續補充相關的筆記。
---

# 🎉 Java 學習歷程 — 完結

> **2026.01.01 ～ 2026.12.31**
>
> **365 Days. 4 Parts. 1 Journey.**
>
> 從一行 Hello World 開始，走完了屬於我的365天。

## 365/365  ✅

- 好啦，終於可以把這個系列畫下句點了！
- 明天起床終於不用再想今天的Java要學什麼了ww。
- 2026年的我，辛苦啦！

### 我們下一段旅程再見ㄌ～～ 👋
