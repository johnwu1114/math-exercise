import React, { Component } from "react";
import { Helmet } from "react-helmet";
import i18n from "i18next";
import { Config } from "../config.js";
import { Translations } from "../i18n.js";

export default class SEO extends Component {

  constructor(props) {
    super(props);
    this.lang = i18n.language;
    this.title = props.title || i18n.t("app-name");
    this.description = props.description || i18n.t("app-description");
    this.keywords = props.keywords || i18n.t("app-keywords");
    document.title = this.title;

    this.meta = [
      {
        name: "description",
        content: this.description,
      },
      {
        name: "keywords",
        content: this.keywords,
      },
      {
        itemprop: "name",
        content: this.title,
      },
      {
        itemprop: "description",
        content: this.description,
      },
      {
        property: "og:title",
        content: this.title,
      },
      {
        property: "og:description",
        content: this.description,
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:url",
        content: `${Config.baseUrl}${window.location.pathname}`,
      },
      {
        property: "fb:app_id",
        content: Config.fbAppId,
      },
      {
        name: "twitter:card",
        content: "summary",
      },
      {
        name: "twitter:title",
        content: this.title,
      },
      {
        name: "twitter:description",
        content: this.description,
      },
    ];

    this.link = [];
    let pathname = window.location.pathname;
    let langPrefix = `/${this.lang}/`;
    let pagePath = pathname.startsWith(langPrefix) ? pathname.substring(langPrefix.length - 1) : "/";
    for (let langCode in Translations) {
      let href = `${Config.baseUrl}/${langCode}${pagePath}`;
      this.link.push({
        rel: "alternate",
        hreflang: langCode,
        href: href
      });
    }
    // 根目錄會依瀏覽器語系切換，當成 x-default；其他頁沒有不分語系的網址，指向英文版。
    this.link.push({
      rel: "alternate",
      hreflang: "x-default",
      href: pagePath === "/" ? `${Config.baseUrl}/` : `${Config.baseUrl}/en${pagePath}`
    });
  }

  render() {
    return (
      <Helmet
        htmlAttributes={{
          lang: this.lang
        }}
        title={this.props.title}
        meta={this.meta}
        link={this.link}
      />
    );
  }
}