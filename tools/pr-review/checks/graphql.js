// Review checks: GraphQL. Loaded after pr-review-config.js; see checks/README.md.
(window.prReviewPacks = window.prReviewPacks || []).push({
  "id": "graphql",
  "layer": "technology",
  "label": "GraphQL",
  "description": "スキーマ互換性・resolver・一覧",
  "defaultEnabled": true,
  "groups": [
    {
      "label": "GraphQL",
      "checks": [
        {
          "id": "graphql-schema",
          "label": "スキーマ互換性・null・必須引数",
          "text": "Check that schema changes keep existing client operations valid. Look for removed or renamed fields, output fields changed from non-null to nullable, input fields or arguments that become required, and new enum values that clients may not handle. Suggest deprecating a field before removing it when clients may still use it.",
          "hint": "GraphQLのフィールド・引数・型を変えたとき"
        },
        {
          "id": "graphql-submodule",
          "label": "サブモジュール管理のスキーマ差分・参照コミット",
          "text": "If the PR uses a GraphQL schema submodule, compare the schema at the commits pinned by the base and proposed versions of the parent repository. Check that the proposed pin and schema changes match the PR's purpose, existing client operations remain valid, and the resolvers and any generated code agree with the pinned schema. Confirm CI can fetch the proposed commit when there is evidence. If either revision or its schema diff is unavailable, state that the submodule schema could not be verified.",
          "hint": "スキーマのサブモジュールの参照コミットを更新したとき",
          "requiresDiff": true
        },
        {
          "id": "graphql-resolver",
          "label": "resolverの認可・エラー・副作用",
          "text": "Check that authorization is enforced on each affected GraphQL field and operation, including nested fields that load related objects without passing through the parent's checks. Check that resolver errors and mutation side effects still match the expected behavior.",
          "hint": "resolverや認可の処理を変えたとき"
        },
        {
          "id": "graphql-bff",
          "label": "画面固有の要求とGraphQL・BFFの責務の境界",
          "text": "Identify whether the changed GraphQL API is a shared domain contract or an intentional backend for a specific frontend. For a shared API, flag screen-specific fields or resolver orchestration when they couple the contract to one client's presentation or duplicate domain rules. For an intentional BFF, check that client-specific adaptation has a clear owner and that shared business rules continue to be enforced in the owning use case or service.",
          "hint": "画面のためにフィールドやresolverを足したとき"
        },
        {
          "id": "graphql-list",
          "label": "ページング・バッチ取得",
          "text": "For changed list fields, check that page size has an upper bound, that ordering is deterministic with a unique tiebreaker so pages do not skip or repeat items, and that fields resolved per item are batched, for example with a DataLoader.",
          "hint": "一覧のフィールドを追加・変更したとき"
        }
      ]
    }
  ]
});
