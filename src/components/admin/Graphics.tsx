/* eslint-disable @next/next/no-img-element */
import React from 'react'

export const Logo = () => (
  <div className="dk-login-logo">
    <img src="/brand/logo-lengkap.png" alt="DibalikKode" width={520} height={100} className="dk-only-light" />
    <img src="/brand/logo-lengkap-gelap.png" alt="DibalikKode" width={520} height={100} className="dk-only-dark" />
    <p>Ruang Redaksi</p>
  </div>
)

export const Icon = () => (
  <>
    <img src="/brand/ikon.png" alt="DibalikKode" width={30} height={24} className="dk-only-light" />
    <img src="/brand/ikon-gelap.png" alt="DibalikKode" width={30} height={24} className="dk-only-dark" />
  </>
)
